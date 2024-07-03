import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

// Provide env before importing the app/controllers.
process.env.SECRET_KEY = 'test-secret-key';

const { createApp } = await import('../app.js');
const app = createApp();

let mongod;
let tokenA; let userA; // author
let tokenB; let userB; // follower / commenter
let postId;

before(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
});

after(async () => {
    await mongoose.disconnect();
    await mongod.stop();
});

test('signup creates a user and returns a token without the password', async () => {
    const res = await request(app).post('/user/signup').send({
        firstName: 'Alice', lastName: 'A', email: 'alice@test.com',
        password: 'secret123', confirmPassword: 'secret123',
    });
    assert.equal(res.status, 201);
    assert.ok(res.body.token, 'token present');
    assert.equal(res.body.profileInfo.email, 'alice@test.com');
    assert.equal(res.body.profileInfo.password, undefined, 'password not leaked');
    tokenA = res.body.token;
    userA = res.body.profileInfo._id;
});

test('signup rejects mismatched passwords', async () => {
    const res = await request(app).post('/user/signup').send({
        firstName: 'X', lastName: 'Y', email: 'mismatch@test.com',
        password: 'aaaaaa', confirmPassword: 'bbbbbb',
    });
    assert.equal(res.status, 400);
});

test('signin succeeds with the correct password', async () => {
    const res = await request(app).post('/user/signin').send({ email: 'alice@test.com', password: 'secret123' });
    assert.equal(res.status, 200);
    assert.ok(res.body.token);
});

test('signin REJECTS a wrong password (regression: bcrypt.compare must be awaited)', async () => {
    const res = await request(app).post('/user/signin').send({ email: 'alice@test.com', password: 'WRONG' });
    assert.equal(res.status, 400, 'wrong password must be rejected');
});

test('second user signs up (for social tests)', async () => {
    const res = await request(app).post('/user/signup').send({
        firstName: 'Bob', lastName: 'B', email: 'bob@test.com',
        password: 'secret123', confirmPassword: 'secret123',
    });
    assert.equal(res.status, 201);
    tokenB = res.body.token;
    userB = res.body.profileInfo._id;
});

test('creating a post requires auth', async () => {
    const res = await request(app).post('/posts').send({ title: 'nope', message: 'x' });
    assert.equal(res.status, 401);
});

test('Alice creates a post', async () => {
    const res = await request(app)
        .post('/posts')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ title: 'My first chronicle', message: 'Hello world', tags: ['intro', 'life'], name: 'Alice A' });
    assert.equal(res.status, 201);
    assert.equal(res.body.creator, userA);
    postId = res.body._id;
});

test('posts list is paginated', async () => {
    const res = await request(app).get('/posts');
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data));
    assert.equal(res.body.data.length, 1);
    assert.equal(res.body.numberOfPages, 1);
    assert.equal(res.body.currentPage, 1);
});

test('search filters posts', async () => {
    const hit = await request(app).get('/posts').query({ search: 'chronicle' });
    assert.equal(hit.body.data.length, 1);
    const miss = await request(app).get('/posts').query({ search: 'zzzznomatch' });
    assert.equal(miss.body.data.length, 0);
});

test('Bob likes Alice\'s post → like recorded + notification to Alice', async () => {
    const res = await request(app).patch(`/posts/${postId}/likePost`).set('Authorization', `Bearer ${tokenB}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.likes.length, 1);
    assert.ok(res.body.likes.includes(userB));

    const notifs = await request(app).get('/notifications').set('Authorization', `Bearer ${tokenA}`);
    assert.equal(notifs.status, 200);
    assert.ok(notifs.body.unread >= 1);
    assert.ok(notifs.body.data.some((n) => n.type === 'like'));
});

test('Bob comments → comment stored + notification', async () => {
    const res = await request(app).post(`/posts/${postId}/comment`)
        .set('Authorization', `Bearer ${tokenB}`).send({ text: 'Great post!' });
    assert.equal(res.status, 201);
    assert.equal(res.body.comments.length, 1);
    assert.equal(res.body.comments[0].text, 'Great post!');

    const notifs = await request(app).get('/notifications').set('Authorization', `Bearer ${tokenA}`);
    assert.ok(notifs.body.data.some((n) => n.type === 'comment'));
});

test('empty comment is rejected', async () => {
    const res = await request(app).post(`/posts/${postId}/comment`)
        .set('Authorization', `Bearer ${tokenB}`).send({ text: '   ' });
    assert.equal(res.status, 400);
});

test('Bob saves then unsaves the post', async () => {
    const save = await request(app).patch(`/posts/${postId}/savePost`).set('Authorization', `Bearer ${tokenB}`);
    assert.equal(save.status, 200);
    assert.ok(save.body.savedPosts.includes(postId));

    const saved = await request(app).get('/posts/saved').set('Authorization', `Bearer ${tokenB}`);
    assert.equal(saved.body.data.length, 1);

    const unsave = await request(app).patch(`/posts/${postId}/savePost`).set('Authorization', `Bearer ${tokenB}`);
    assert.ok(!unsave.body.savedPosts.includes(postId));
});

test('Bob follows Alice → counts update + follow notification', async () => {
    const res = await request(app).patch(`/user/${userA}/follow`).set('Authorization', `Bearer ${tokenB}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.isFollowing, true);
    assert.ok(res.body.target.followers.includes(userB));
    assert.ok(res.body.me.following.includes(userA));

    const notifs = await request(app).get('/notifications').set('Authorization', `Bearer ${tokenA}`);
    assert.ok(notifs.body.data.some((n) => n.type === 'follow'));
});

test('cannot follow yourself', async () => {
    const res = await request(app).patch(`/user/${userA}/follow`).set('Authorization', `Bearer ${tokenA}`);
    assert.equal(res.status, 400);
});

test('feed returns followed authors\' posts', async () => {
    const res = await request(app).get('/posts/feed').set('Authorization', `Bearer ${tokenB}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 1, 'Bob follows Alice so sees her post');
});

test('non-owner cannot delete a post', async () => {
    const res = await request(app).delete(`/posts/${postId}`).set('Authorization', `Bearer ${tokenB}`);
    assert.equal(res.status, 403);
});

test('owner can delete a post', async () => {
    const res = await request(app).delete(`/posts/${postId}`).set('Authorization', `Bearer ${tokenA}`);
    assert.equal(res.status, 200);
});

test('profile endpoint returns public user with counts and no password', async () => {
    const res = await request(app).get(`/user/${userA}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.email, 'alice@test.com');
    assert.equal(res.body.password, undefined);
    assert.equal(typeof res.body.postCount, 'number');
});

test('image upload falls back to inline when Cloudinary is not configured', async () => {
    const res = await request(app).post('/posts/upload')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ image: 'data:image/png;base64,AAAA' });
    assert.equal(res.status, 200);
    assert.equal(res.body.storage, 'inline');
    assert.equal(res.body.url, 'data:image/png;base64,AAAA');
});
