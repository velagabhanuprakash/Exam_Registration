import styles from './Button.module.css';

export default function Button({
  children,
  variant = 'primary',
  disabled,
  loading,
  type = 'button',
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${styles.btn} ${styles[variant]} ${className}`.trim()}
      {...props}
    >
      {loading ? 'Please wait...' : children}
    </button>
  );
}
