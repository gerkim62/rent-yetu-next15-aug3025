import { useEffect, useState } from "react";

import { useScrollDirection } from "use-scroll-direction";

export default function useScrollAwareNav() {
  const { scrollDirection } = useScrollDirection();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (scrollDirection === "DOWN") {
      setVisible(false);
    } else if (scrollDirection === "UP") {
      setVisible(true);
    }
  }, [scrollDirection]);

  return {
    showNav: visible,
    scrollDirection,
  };
}
