import type { SVGProps } from "react";

export const Icons = {
  logo: (props: SVGProps<SVGSVGElement>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 12H4" />
      <path d="M16 6H4" />
      <path d="M12 18H4" />
      <path d="m18 12 4 4" />
      <path d="m18 12-4 4" />
    </svg>
  ),
};
