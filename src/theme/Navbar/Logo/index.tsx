import React from 'react';
import Logo from '@theme/Logo';

// The page holds the light and the dark logo, each with its alt text: the link is named here instead,
// so that the brand is read once.
export default function NavbarLogo(): React.JSX.Element {
  return (
    <Logo
      aria-label="RMIA Docs"
      className="navbar__brand"
      imageClassName="navbar__logo"
      titleClassName="navbar__title text--truncate"
    />
  );
}
