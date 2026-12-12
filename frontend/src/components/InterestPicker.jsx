export function InterestPicker({ interests, selected, onChange }) {
  function toggle(id) {
    onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
  }
  return <div className="chips">
    {interests.map((interest) => <label key={interest.id}>
      <input type="checkbox" checked={selected.includes(interest.id)} onChange={() => toggle(interest.id)} />
      <span>{interest.label}</span>
    </label>)}
  </div>;
}
