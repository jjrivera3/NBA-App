const link = "hover:text-gray-400 hover:underline";

const Footer = () => (
  <footer className="mt-10 border-t border-gray-700 bg-[#1b1b1b] px-4 py-6 text-gray-300 md:px-8">
    <div className="flex flex-col items-center gap-4">
      <nav className="flex gap-4 text-[14px]" aria-label="Footer">
        <a href="/about" className={link}>
          About
        </a>
        <a href="mailto:joseph@heatcheckhub.com" className={link}>
          Contact
        </a>
        <a href="/privacypolicy" className={link}>
          Privacy Policy
        </a>
      </nav>
      <hr className="w-full border-0 border-b border-gray-600 opacity-60" />
      <p className="text-[12px] text-gray-500">© {new Date().getFullYear()} Heat Check Hub. All rights reserved.</p>
    </div>
  </footer>
);

export default Footer;
