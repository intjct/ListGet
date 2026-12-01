import { useState } from "react";
import { faviconUrl } from "../lib/icons";

interface Props {
  domain?: string | null;
  color: string;
  letter: string;
}

export function IconAvatar({ domain, color, letter }: Props) {
  const [failed, setFailed] = useState(false);

  if (domain && !failed) {
    return (
      <div className="ic" style={{ background: "#fff", padding: 5 }}>
        <img
          src={faviconUrl(domain, 64)}
          alt=""
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
          onError={() => setFailed(true)}
        />
      </div>
    );
  }

  return (
    <div className="ic" style={{ background: color }}>
      {letter}
    </div>
  );
}
