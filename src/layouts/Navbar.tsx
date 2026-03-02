import Breadcrumbs from '../components/Breadcrumbs';

interface NavbarProps {
  breadcrumbItems: string[];
}

export default function Navbar({ breadcrumbItems }: NavbarProps) {
  return (
    <nav className="border-b-2 border-gray-200 bg-white px-8 py-4">
      <Breadcrumbs items={breadcrumbItems} />
    </nav>
  );
}
