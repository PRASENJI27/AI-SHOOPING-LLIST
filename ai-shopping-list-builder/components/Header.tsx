import React from 'react';

const Header: React.FC = () => {
    const NavLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
        <a href={href} className="text-gray-400 hover:text-white transition-colors duration-200 px-3 py-2 text-sm font-medium">
            {children}
        </a>
    );

    return (
        <header className="absolute top-0 left-0 right-0 z-20 p-4">
            <nav className="max-w-7xl mx-auto flex items-center justify-center">
                <NavLink href="#">Community</NavLink>
                <NavLink href="#">Enterprise</NavLink>
                <NavLink href="#">Resources</NavLink>
                <NavLink href="#">Careers</NavLink>
                <NavLink href="#">Pricing</NavLink>
            </nav>
        </header>
    );
};

export default Header;
