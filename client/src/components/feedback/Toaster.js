import { Snackbar, Alert } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { HIDE_TOAST } from '../../reducers/ui';

const Toaster = () => {
  const dispatch = useDispatch();
  const toast = useSelector((state) => state.ui.toast);

  return (
    <Snackbar
      open={toast.open}
      autoHideDuration={3200}
      onClose={() => dispatch(HIDE_TOAST())}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Alert
        onClose={() => dispatch(HIDE_TOAST())}
        severity={toast.severity}
        variant="filled"
        sx={{ borderRadius: 3, fontWeight: 600 }}
      >
        {toast.message}
      </Alert>
    </Snackbar>
  );
};

export default Toaster;
