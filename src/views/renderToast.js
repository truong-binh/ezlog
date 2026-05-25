import { toast } from 'react-toastify';
import { TIME_SHOW_ALERT_MESS } from 'const/common';

export function toastError(context, message, containerId) {
  if (context.toastId) {
    toast.dismiss(context.toastId);
  }
  context.toastId = toast.error(message, { containerId, autoClose: TIME_SHOW_ALERT_MESS });
}

export function toastInfo(context, message, containerId) {
  if (context.toastId) {
    toast.dismiss(context.toastId);
  }
  context.toastId = toast.info(message, { containerId, autoClose: TIME_SHOW_ALERT_MESS });
}

export function toastWarn(context, message, containerId) {
  if (context.toastId) {
    toast.dismiss(context.toastId);
  }
  context.toastId = toast.warn(message, { containerId, autoClose: TIME_SHOW_ALERT_MESS });
}
