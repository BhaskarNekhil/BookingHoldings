export function Button({ variant = "primary", className = "", children, ...props }) {
  return <button className={`${variant === "ghost" ? "ghost" : ""} ${className}`.trim()} {...props}>{children}</button>;
}
