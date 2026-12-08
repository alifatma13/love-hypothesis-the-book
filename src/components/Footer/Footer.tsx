import s from "./Footer.module.css";

export function Footer() {
	return (
		<footer className={s.footer}>
			<div className={s.inner}>
				<span className={s.label}>Made by</span>
				<a
					className={s.profile}
					href="https://www.linkedin.com/in/alifatma13/"
					target="_blank"
					rel="noopener noreferrer"
				>
					Fatma Ali
				</a>
			</div>
		</footer>
	);
}
