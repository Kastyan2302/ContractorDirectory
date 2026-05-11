import { projectSections } from "../features/contractors/model";

export default function UtilityView({
  activeView,
  contractors,
  projects,
  categoryGroups,
  hiddenCategories,
  hiddenSections,
  onToggleCategory,
  onToggleSection,
  onDashboard
}) {
  const isSettings = activeView === "settings";

  return (
    <section className="utility-view">
      <article className="panel">
        <span className="eyebrow">{isSettings ? "Settings" : "Support"}</span>
        <h2>{isSettings ? "Настройки базы" : "Помощь и поддержка"}</h2>
        {isSettings ? (
          <>
            <p>Настройте, какие разделы и категории показываются в левом меню. Поиск всё равно ищет по всей базе.</p>
            <div className="settings-grid">
              <div>
                <h4>Разделы</h4>
                {projectSections.map((section) => (
                  <label className="settings-toggle" key={section}>
                    <input
                      type="checkbox"
                      checked={!hiddenSections.includes(section)}
                      onChange={() => onToggleSection(section)}
                    />
                    <span>{section}</span>
                  </label>
                ))}
              </div>
              <div>
                <h4>Категории</h4>
                {categoryGroups.flatMap((category) =>
                  category.children.map((child) => (
                    <label className="settings-toggle" key={child}>
                      <input
                        type="checkbox"
                        checked={!hiddenCategories.includes(child)}
                        onChange={() => onToggleCategory(child)}
                      />
                      <span>{child}</span>
                    </label>
                  ))
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="support-warning">
            <strong>!</strong>
            <div>
              <p>Предлагаю настроить эту кнопку, чтобы эта страница переадресовывала в чат Mattermost с Portal Support.</p>
              <p>Здесь пока нет сброса пароля, согласия на обработку персональных данных, уведомления о куках и возможности добавлять проекты.</p>
              <p>Проекты стоит подтягивать с портала, как и почту с паролем сотрудников.</p>
            </div>
          </div>
        )}
        <div className="details">
          <div>
            <span>Подрядчиков</span>
            <strong>{contractors.length}</strong>
          </div>
          <div>
            <span>Проектов</span>
            <strong>{projects.length}</strong>
          </div>
        </div>
        <button className="primary utility-action" onClick={onDashboard}>
          Вернуться к базе
        </button>
      </article>
    </section>
  );
}
