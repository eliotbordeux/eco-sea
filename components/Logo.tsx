/* eslint-disable @next/next/no-img-element */
export default function Logo({ size = 44 }: { size?: number }) {
  return <img src="/logo.svg" alt="" width={size} height={size} />;
}
