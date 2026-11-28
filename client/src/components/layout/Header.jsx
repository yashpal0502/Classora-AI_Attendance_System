import React from "react";
import { Link } from "react-router-dom";
import { GraduationCap, Menu, X, Sun } from "lucide-react";

import { useState } from "react";
import Button from "../common/Button";

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { name: "Home", path: "/" },
    { name: "Features", path: "/#features" },
    { name: "About", path: "/#about" },
  ];
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-lg border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-6">
        <div className="h-20 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-[#635BFF] flex items-center justify-center">
              <GraduationCap className="text-white" size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900">Classora</h1>

              <p className="text-[10px] tracking-wider text-slate-500">
                SMART ATTENDANCE
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                className="text-sm font-medium text-slate-600 hover:text-[#635BFF] transition"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            {/* Future Theme Toggle */}
            <button
              type="button"
              disabled
              title="Dark mode coming soon"
              className="p-2.5 rounded-xl text-slate-500 bg-slate-50 opacity-60 cursor-not-allowed"
            >
              <Sun size={19} />
            </button>

            <Link to="/login">
              <Button variant="outline">Login</Button>
            </Link>

            <Link to="/register">
              <Button>Get Started</Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-slate-100"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-5 border-t border-slate-100 space-y-4">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm font-medium text-slate-600 hover:text-[#635BFF]"
              >
                {item.name}
              </Link>
            ))}

            <div className="flex gap-3 pt-2">
              <Link
                to="/login"
                className="flex-1"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Button variant="outline" className="w-full">
                  Login
                </Button>
              </Link>

              <Link
                to="/register"
                className="flex-1"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Button className="w-full">Get Started</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
