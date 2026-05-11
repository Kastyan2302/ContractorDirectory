import { hasContractorSection } from "../features/contractors/model";
import { SidebarIcon } from "../components/icons";

export default function NavigationIndex({
  type,
  projects = [],
  sections = [],
  categoryGroups = [],
  contractors,
  onOpenProject,
  onSelectSection,
  onSelectSubcategory
}) {
  const config = {
    projects: {
      title: "Проекты",
      subtitle: "Все проектные карточки и количество связанных компаний.",
      icon: <SidebarIcon type="projects" />
    },
    sections: {
      title: "Разделы",
      subtitle: "Разделы проекта и количество компаний по каждому направлению.",
      icon: <SidebarIcon type="sections" />
    },
    categories: {
      title: "Категории",
      subtitle: "Категории подрядчиков и количество компаний внутри каждой.",
      icon: <SidebarIcon type="categories" />
    }
  }[type];

  const items =
    type === "projects"
      ? projects.map((project) => ({
          id: project.id,
          title: project.code,
          subtitle: project.name,
          count: project.contractorLinks.length,
          onClick: () => onOpenProject(project.id)
        }))
      : type === "sections"
        ? sections.map((section) => ({
            id: section,
            title: section,
            subtitle: "Раздел проекта",
            count: contractors.filter((contractor) => hasContractorSection(contractor, section)).length,
            onClick: () => onSelectSection(section)
          }))
        : categoryGroups.flatMap((category) =>
            category.children.map((child) => ({
              id: child,
              title: child,
              subtitle: category.name,
              color: category.color,
              count: contractors.filter((contractor) => contractor.subcategory === child).length,
              onClick: () => onSelectSubcategory(child)
            }))
          );

  return (
    <section className="directory-index">
      <div className="directory-index-head">
        <span className="home-card-icon">{config.icon}</span>
        <div>
          <h2>{config.title}</h2>
          <p>{config.subtitle}</p>
        </div>
      </div>
      <div className="directory-index-grid">
        {items.map((item) => (
          <button className="directory-index-card" key={item.id} onClick={item.onClick}>
            <span
              className="directory-index-dot"
              style={item.color ? { background: item.color } : undefined}
            />
            <div>
              <strong>{item.title}</strong>
              <small>{item.subtitle}</small>
            </div>
            <em>{item.count}</em>
          </button>
        ))}
      </div>
    </section>
  );
}
