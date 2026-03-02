interface BreadcrumbsProps {
  items: string[];
}

export default function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav className="flex items-center gap-2 text-sm">
      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <span
            className={
              index === items.length - 1
                ? 'font-semibold text-gray-900'
                : 'text-gray-600'
            }
          >
            {item}
          </span>
          {index < items.length - 1 && (
            <span className="text-gray-400">{'>'}</span>
          )}
        </div>
      ))}
    </nav>
  );
}
