
import React, { useContext } from 'react';
import { AppContext } from '../App';
import { Role } from '../types';

interface HeaderProps {
  role: Role;
  title: string;
}

const Header: React.FC<HeaderProps> = ({ role, title }) => {
  const { setRole } = useContext(AppContext);

  return (
    <header className="bg-brand-dark text-white p-4 shadow-md sticky top-0 z-10">
      <div className="container mx-auto flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-sm capitalize opacity-80">Role: {role}</p>
        </div>
        <button
          onClick={() => setRole(null)}
          className="bg-brand-light text-brand-dark font-semibold py-2 px-4 rounded hover:bg-white transition-colors"
        >
          Switch Role
        </button>
      </div>
    </header>
  );
};

export default Header;
