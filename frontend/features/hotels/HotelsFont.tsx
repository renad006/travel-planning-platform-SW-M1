import { Plus_Jakarta_Sans } from "next/font/google";

const font = Plus_Jakarta_Sans({ subsets: ["latin"] });

/** The hotel pages' own typeface, used as the layout of every hotel route so other pages keep theirs. */
export default function HotelsFont({ children }: { children: React.ReactNode }) {
  return <div className={font.className}>{children}</div>;
}
