import { useMemo, useState } from "react";
import { projectSections } from "./model";
import { CheckboxMark, DeleteIconButton } from "../../components/icons";

export default function ContractorEditor({
  contractorForm,
  formError,
  isEditing,
  projects,
  categoryGroups,
  savingContractor,
  onChange,
  onClose,
  onDelete,
  onSubmit
}) {
  const [isProjectPickerOpen, setIsProjectPickerOpen] = useState(false);
  const [projectQuery, setProjectQuery] = useState("");
  const selectedProjects = useMemo(
    () => projects.filter((project) => contractorForm.projectIds.includes(project.id)),
    [contractorForm.projectIds, projects]
  );
  const filteredProjects = useMemo(() => {
    const query = projectQuery.trim().toLowerCase();

    if (!query) return projects;

    return projects.filter((project) =>
      `${project.code} ${project.name} ${project.city || ""}`.toLowerCase().includes(query)
    );
  }, [projectQuery, projects]);
  const projectSummary =
    selectedProjects.length > 0
      ? selectedProjects.map((project) => project.code).join(", ")
      : "Выберите проекты";

  return (
    <div className="modal-backdrop" role="presentation">
      <form className="contractor-editor" onSubmit={onSubmit}>
        <div className="editor-head">
          <div>
            <span>{isEditing ? "Редактирование" : "Новая запись"}</span>
            <h2>{isEditing ? "Данные подрядчика" : "Добавить подрядчика"}</h2>
          </div>

          <button type="button" className="icon-button" onClick={onClose}>
            ×
          </button>
        </div>

        {formError && <div className="form-error">{formError}</div>}

        <div className="form-grid">
          <label>
            <span>Название</span>
            <input
              value={contractorForm.name}
              onChange={(event) => onChange("name", event.target.value)}
              placeholder="Название компании"
              required
            />
          </label>

          <label>
            <span>Тип работ</span>
            <input
              value={contractorForm.type}
              onChange={(event) => onChange("type", event.target.value)}
              placeholder="Генподрядчик, поставщик, студия"
            />
          </label>

          <label>
            <span>Категория</span>
            <select
              value={contractorForm.subcategory}
              onChange={(event) => onChange("subcategory", event.target.value)}
            >
              {categoryGroups.map((category) => (
                <optgroup label={category.name} key={category.name}>
                  {category.children.map((child) => (
                    <option value={child} key={child}>
                      {child}
                    </option>
                  ))}
                </optgroup>
              ))}
              <option value="__new__">⊕ Новая категория</option>
            </select>
            {contractorForm.subcategory === "__new__" && (
              <input
                className="inline-new-category"
                value={contractorForm.newCategory}
                onChange={(event) => onChange("newCategory", event.target.value)}
                placeholder="Название новой категории"
              />
            )}
          </label>

          <label>
            <span>Город</span>
            <input
              value={contractorForm.city}
              onChange={(event) => onChange("city", event.target.value)}
              placeholder="Москва"
            />
          </label>

          <label>
            <span>Страна</span>
            <input
              value={contractorForm.country}
              onChange={(event) => onChange("country", event.target.value)}
              placeholder="Россия"
            />
          </label>

          <label>
            <span>Сайт</span>
            <input
              value={contractorForm.website}
              onChange={(event) => onChange("website", event.target.value)}
              placeholder="https://example.ru"
            />
          </label>

          <label>
            <span>Email</span>
            <input
              type="email"
              value={contractorForm.email}
              onChange={(event) => onChange("email", event.target.value)}
              placeholder="office@example.ru"
            />
          </label>

          <label>
            <span>Телефон</span>
            <input
              value={contractorForm.phone}
              onChange={(event) => onChange("phone", event.target.value)}
              placeholder="+7 000 000 00 00"
            />
          </label>

          <label>
            <span>ИНН</span>
            <input
              value={contractorForm.inn}
              onChange={(event) => onChange("inn", event.target.value)}
              placeholder="7700000000"
            />
          </label>

          <label>
            <span>Генеральный директор</span>
            <input
              value={contractorForm.generalDirector}
              onChange={(event) => onChange("generalDirector", event.target.value)}
              placeholder="ФИО"
            />
          </label>

          <label>
            <span>СРО</span>
            <input
              value={contractorForm.sroStatus}
              onChange={(event) => onChange("sroStatus", event.target.value)}
              placeholder="Есть / нет / номер допуска"
            />
          </label>

        </div>

        <label className="form-wide">
          <span>Теги через запятую</span>
          <input
            value={contractorForm.tags}
            onChange={(event) => onChange("tags", event.target.value)}
            placeholder="Fit-out, MEP, Retail"
          />
        </label>

        <div className="form-wide checkbox-group project-picker">
          <span>Проекты</span>
          <button
            type="button"
            className={isProjectPickerOpen ? "project-picker-toggle open" : "project-picker-toggle"}
            onClick={() => setIsProjectPickerOpen((prev) => !prev)}
          >
            <strong>{projectSummary}</strong>
            <span>{selectedProjects.length || "Не выбраны"}</span>
          </button>

          {isProjectPickerOpen && (
            <div className="project-picker-menu">
              <input
                value={projectQuery}
                onChange={(event) => setProjectQuery(event.target.value)}
                placeholder="Найти проект по номеру или названию"
              />
              <div className="project-picker-list">
                {filteredProjects.map((project) => (
                  <label className="checkbox-wrapper" key={project.id}>
                    <input
                      type="checkbox"
                      className="check"
                      checked={contractorForm.projectIds.includes(project.id)}
                      onChange={(event) => {
                        const nextProjectIds = event.target.checked
                          ? [...contractorForm.projectIds, project.id]
                          : contractorForm.projectIds.filter((id) => id !== project.id);

                        onChange("projectIds", nextProjectIds);
                      }}
                    />
                    <span className="label">
                      <CheckboxMark />
                      <strong>{project.code}</strong>
                      <span>{project.name}</span>
                    </span>
                  </label>
                ))}
                {filteredProjects.length === 0 && (
                  <div className="empty-inline">Проекты не найдены</div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="form-wide checkbox-group">
          <span>Разделы</span>
          <div className="section-checkbox-grid">
            {projectSections.map((section) => (
              <label className="checkbox-wrapper" key={section}>
                <input
                  type="checkbox"
                  className="check"
                  checked={contractorForm.sections.includes(section)}
                  onChange={(event) => {
                    const nextSections = event.target.checked
                      ? [...contractorForm.sections, section]
                      : contractorForm.sections.filter((item) => item !== section);

                    onChange("sections", nextSections);
                  }}
                />
                <span className="label">
                  <CheckboxMark />
                  <strong>{section}</strong>
                </span>
              </label>
            ))}
          </div>
        </div>

        <label className="form-wide">
          <span>Описание</span>
          <textarea
            value={contractorForm.description}
            onChange={(event) => onChange("description", event.target.value)}
            placeholder="Краткое описание опыта, специализации и условий работы"
          />
        </label>

        <div className="editor-actions">
          {isEditing && (
            <DeleteIconButton onClick={onDelete} />
          )}
          <button type="button" className="secondary" onClick={onClose}>
            Отмена
          </button>
          <button
            type="submit"
            className="primary"
            disabled={savingContractor || !contractorForm.name.trim() || contractorForm.sections.length === 0}
          >
            {savingContractor ? "Сохранение..." : "Сохранить"}
          </button>
        </div>
      </form>
    </div>
  );
}
