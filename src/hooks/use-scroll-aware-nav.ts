import { useScrollDirection } from "use-scroll-direction";

function useScrollAwareNav() {
  const { scrollDirection } = useScrollDirection();

  // Compute visibility based on scroll direction
  const visible = scrollDirection !== "DOWN";

  return {
    showNav: visible,
    scrollDirection,
  };
}

export default useScrollAwareNav;
