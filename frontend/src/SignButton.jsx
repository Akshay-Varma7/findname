import "./SignButton.css";
export default function SignButton({ textProp, onClickProp }) {
  return (
    <button className="sign-button" onClick={onClickProp}>{textProp}</button>
  );
}