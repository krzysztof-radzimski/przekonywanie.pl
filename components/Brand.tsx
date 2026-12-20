import { site } from "@/content/site";

export default function Brand() {
  const { smallLogo, name, nameAccent } = site.brand;

  return (
    <span className="brand">
      <img src={smallLogo} alt="" width={50} height={50} />
      <span className="brand__name">
        {name} <span>{nameAccent}</span>
      </span>
    </span>
  );
}
