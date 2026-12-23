import { useId, type InputHTMLAttributes } from "react";
import "./TextField.css";

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  hint?: string;
  error?: string;
};

export default function TextField({ label, hint, error, ...props }: TextFieldProps) {
  const id = useId();
  const message = error ?? hint;
  const messageId = `${id}-message`;

  return (
    <div className="text-field">
      <label className="text-field__label" htmlFor={id}>
        {label}
      </label>
      <input
        {...props}
        id={id}
        className="text-field__input"
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
      />
      {message && (
        <p
          id={messageId}
          className={error ? "text-field__message text-field__message--error" : "text-field__message"}
        >
          {message}
        </p>
      )}
    </div>
  );
}
