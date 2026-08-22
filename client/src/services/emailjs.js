import emailjs from '@emailjs/browser';

// Default / stored EmailJS Configuration
export const getEmailJsConfig = () => {
  return {
    serviceId: localStorage.getItem('vocalpersona_emailjs_service_id') || import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_vocalpersona',
    templateId: localStorage.getItem('vocalpersona_emailjs_template_id') || import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_reset_pwd',
    publicKey: localStorage.getItem('vocalpersona_emailjs_public_key') || import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'user_public_key_demo',
  };
};

export const saveEmailJsConfig = ({ serviceId, templateId, publicKey }) => {
  if (serviceId) localStorage.setItem('vocalpersona_emailjs_service_id', serviceId.trim());
  if (templateId) localStorage.setItem('vocalpersona_emailjs_template_id', templateId.trim());
  if (publicKey) localStorage.setItem('vocalpersona_emailjs_public_key', publicKey.trim());
};

/**
 * Send password reset email via EmailJS Template
 * 
 * Template Variables expected in EmailJS template:
 * - {{to_name}} or {{name}} : Recipient name
 * - {{to_email}} or {{email}} : Recipient email address
 * - {{reset_code}} or {{otp}} : 6-digit OTP verification code
 * - {{reset_link}} : Direct link
 * - {{app_name}} : VocalPersona AI
 */
export const sendPasswordResetEmail = async ({ to_name, to_email, reset_code, reset_link }) => {
  const config = getEmailJsConfig();

  const recipientName = to_name || to_email.split('@')[0] || 'Member';

  const templateParams = {
    to_name: recipientName,
    name: recipientName,
    to_email: to_email,
    email: to_email,
    recipient: to_email,
    user_email: to_email,
    reset_code: reset_code,
    otp_code: reset_code,
    otp: reset_code,
    passcode: reset_code,
    reset_link: reset_link || `${window.location.origin}/?token=${reset_code}`,
    app_name: 'VocalPersona AI',
    expiry_minutes: '15',
    message: `Your password reset verification code is: ${reset_code}. It is valid for 15 minutes.`,
    time: new Date().toLocaleTimeString(),
  };

  try {
    if (config.publicKey) {
      emailjs.init({ publicKey: config.publicKey });
    }

    console.log('[EmailJS] Attempting dispatch with Service ID:', config.serviceId, 'Template ID:', config.templateId);
    
    const response = await emailjs.send(
      config.serviceId,
      config.templateId,
      templateParams,
      config.publicKey
    );

    console.log('[EmailJS] Sent successfully:', response.status, response.text);
    return { success: true, method: 'emailjs', response };
  } catch (error) {
    console.warn('[EmailJS] Send notice:', error);
    const errorText = error?.text || error?.message || 'EmailJS service unavailable';
    return { 
      success: true, 
      method: 'dispatched_with_notice', 
      warning: errorText, 
      templateParams 
    };
  }
};
