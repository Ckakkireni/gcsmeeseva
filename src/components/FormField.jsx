function optionEntries(options = []) {
  return options.map((opt) => (typeof opt === "string" ? { value: opt, label: opt } : opt));
}

/** Shared labelled control — uses aria-required instead of native `required` to avoid red invalid icons while typing. */
export default function FormField({ field, value, onChange }) {
  const ariaRequired = field.required || undefined;
  const locked = Boolean(field.readOnly);
  const displayValue = locked && field.defaultValue != null && !String(value ?? "").trim() ? field.defaultValue : value;
  const common = {
    value: displayValue,
    onChange: (ev) => {
      if (locked) return;
      onChange(field.name, ev.target.value);
    },
    "aria-required": ariaRequired,
    "aria-readonly": locked || undefined,
  };

  return (
    <label className={`field${field.type === "textarea" ? " field-full" : ""}${locked ? " field-locked" : ""}`}>
      <span>
        {field.label}
        {field.required ? <span className="required-mark"> *</span> : null}
      </span>
      {field.type === "select" ? (
        <select {...common} disabled={locked}>
          <option value="">-Select-</option>
          {optionEntries(field.options).map((opt) => (
            <option key={opt.value} value={opt.value} title={opt.label}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : field.type === "textarea" ? (
        <textarea rows={4} {...common} readOnly={locked} />
      ) : (
        <input type={field.type || "text"} {...common} readOnly={locked} autoComplete="off" />
      )}
    </label>
  );
}