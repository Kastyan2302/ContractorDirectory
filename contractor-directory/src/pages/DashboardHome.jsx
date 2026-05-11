import { hasContractorSection } from "../features/contractors/model";
import { SidebarIcon } from "../components/icons";

export default function DashboardHome({
  projects,
  categoryGroups,
  sections,
  contractors,
  onOpenProject,
  onSelectSubcategory,
  onSelectSection,
  onOpenProjectsIndex,
  onOpenCategoriesIndex,
  onOpenSectionsIndex,
  onAddCompany
}) {
  const totalCategories = categoryGroups.reduce(
    (sum, category) => sum + category.children.length,
    0
  );

  return (
    <section className="dashboard-home">
      <article className="home-card home-card-projects">
        <button className="home-card-head home-card-head-button" onClick={onOpenProjectsIndex}>
          <span className="home-card-icon"><SidebarIcon type="projects" /></span>
          <div>
            <strong>Проекты</strong>
            <p>{projects.length} активных проекта</p>
          </div>
        </button>
        <div className="home-card-list">
          {projects.map((project) => (
            <button key={project.id} onClick={() => onOpenProject(project.id)}>
              <span>{project.code}</span>
              <em>{project.name}</em>
              <small>{project.contractorLinks.length}</small>
            </button>
          ))}
        </div>
      </article>

      <article className="home-card">
        <button className="home-card-head home-card-head-button" onClick={onOpenCategoriesIndex}>
          <span className="home-card-icon"><SidebarIcon type="categories" /></span>
          <div>
            <strong>Категории</strong>
            <p>{totalCategories} направлений подрядчиков</p>
          </div>
        </button>
        <div className="home-card-list">
          {categoryGroups.flatMap((category) =>
            category.children.map((child) => (
              <button key={child} onClick={() => onSelectSubcategory(child)}>
                <span>{child}</span>
                <small>
                  {contractors.filter((contractor) => contractor.subcategory === child).length}
                </small>
              </button>
            ))
          )}
        </div>
      </article>

      <article className="home-card">
        <button className="home-card-head home-card-head-button" onClick={onOpenSectionsIndex}>
          <span className="home-card-icon"><SidebarIcon type="sections" /></span>
          <div>
            <strong>Разделы</strong>
            <p>{sections.length} разделов проекта</p>
          </div>
        </button>
        <div className="home-section-list">
          {sections.map((section) => (
            <button key={section} onClick={() => onSelectSection(section)}>
              {section}
              <small>
                {contractors.filter((contractor) => hasContractorSection(contractor, section)).length}
              </small>
            </button>
          ))}
        </div>
      </article>

      <article className="home-card home-card-add">
        <div className="home-card-head">
          <span className="home-card-icon">+</span>
          <div>
            <strong>Добавить компанию</strong>
            <p>Новый подрядчик, контакты, проекты и разделы</p>
          </div>
        </div>
        <button className="primary" onClick={onAddCompany}>
          + Добавить
        </button>
      </article>
    </section>
  );
}
