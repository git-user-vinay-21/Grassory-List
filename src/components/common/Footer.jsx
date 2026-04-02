function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      id="app-footer"
      className="mt-4 border-top border-warning-subtle"
      style={{
        background:
          "linear-gradient(135deg, rgba(255, 193, 7, 0.50), rgba(255, 221, 87, 0.35))",
      }}
    >
      <div className="text-center py-2 small text-dark">
        Copyright {year} Grocery Point. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
