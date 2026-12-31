import { useEffect, useState } from "react";
import { getDistrictsForState, INDIAN_STATES } from "../data/indiaLocations";

export default function StateDistrictSelect({ state, district, onStateChange, onDistrictChange, required = true }) {
  const [districts, setDistricts] = useState([]);

  useEffect(() => {
    setDistricts(getDistrictsForState(state));
  }, [state]);

  return (
    <>
      <label className="field">
        <span>State {required ? "*" : ""}</span>
        <select value={state} onChange={(e) => onStateChange(e.target.value)} required={required}>
          <option value="">-- Select State --</option>
          {INDIAN_STATES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>District {required ? "*" : ""}</span>
        <select
          value={district}
          onChange={(e) => onDistrictChange(e.target.value)}
          required={required}
          disabled={!state}
        >
          <option value="">-- Select District --</option>
          {districts.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}