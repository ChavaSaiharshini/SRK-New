import { useState } from "react";
import { Link } from "react-router-dom";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { name: "Home", href: "#home" },
    { name: "About", href: "#about" },
    { name: "Solutions", href: "#solutions" },
    { name: "Projects", href: "#projects" },
    { name: "Contact", href: "#contact" },
  ];

  return (
    <nav className="w-full bg-[#F7F6F0] border-b border-[#E8E8DF] relative z-50">

      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-20 flex items-center justify-between">

        {/* Brand */}
        <Link to="/" className="flex items-center gap-3">
          <div className="w-11 h-11 bg-[#123D32] rounded-xl flex items-center justify-center">
            <span className="text-[#EBAF45] text-xl font-bold">S</span>
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-wide text-[#123D32]">
              SRK SOLAR
            </h1>
            <p className="text-[10px] tracking-[0.25em] text-[#68736E]">
              POWERING A BRIGHTER FUTURE
            </p>
          </div>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden md:flex items-center gap-9 text-sm font-medium text-[#34443D]">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="hover:text-[#D69A32] transition"
            >
              {link.name}
            </a>
          ))}
        </div>

        {/* Desktop login */}
        <button className="hidden md:block bg-[#123D32] text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-[#092B24] transition">
          Customer Login
        </button>

        {/* Mobile menu button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden text-[#123D32] text-3xl"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "×" : "☰"}
        </button>

      </div>

      {/* Mobile navigation */}
      {menuOpen && (
        <div className="md:hidden bg-[#F7F6F0] border-t border-[#E8E8DF] px-6 py-5">

          <div className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-[#34443D] font-medium hover:text-[#D69A32]"
              >
                {link.name}
              </a>
            ))}

            <button className="bg-[#123D32] text-white px-6 py-3 rounded-full text-sm font-medium">
              Customer Login
            </button>
          </div>

        </div>
      )}

    </nav>
  );
}

export default Navbar;