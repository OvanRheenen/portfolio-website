'use client';

import styles from "./Header.module.scss";
import Link from "next/link";
import { usePathname, useSelectedLayoutSegments } from "next/navigation";
import HomeHeaderNav from "./HomeHeaderNav";

export default function Header() {
	const pathname = usePathname();
	// Not pathname === "/": when Vercel re-renders the cached homepage, the server
	// sees "/index", drops the nav from the HTML and causes a hydration error.
	const isHome = useSelectedLayoutSegments().includes("(home)");
	const title = "Nina Merk";

	const onTitleClick = (e: React.MouseEvent) => {
		if (pathname !== "/") return; // let the Link navigate
		e.preventDefault();
		if (window.location.search) {
			window.history.pushState({}, "", "/");
			window.dispatchEvent(new PopStateEvent("popstate"));
		}
		// re-scatter the dotfield without a reload (home listens for this)
		window.dispatchEvent(new Event("reshuffle"));
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	return (
		<header>
			<div className={styles.headerTitle}>
					<Link href="/" onClick={onTitleClick}>{title}</Link>
			</div>
			{isHome && <HomeHeaderNav />}
		</header>
	);
}
