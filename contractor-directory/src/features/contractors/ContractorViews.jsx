import { useEffect, useRef, useState } from "react";
import {
  downloadContractorCollectionExcel,
  downloadContractorExcel,
  getContractorShareUrl,
  getEmployeeName,
  getInitials,
  getPrivateNotes,
  getRatingStats,
  getReviews,
  getStatusLabel,
  getWebsiteUrl,
  hasContractorSection,
  projectSections,
  sortProjectsByNumberDesc
} from "./model";
import { BookmarkIcon, GlobeIcon, LocationIcon, PaperPlaneIcon, SidebarIcon, TeamIcon } from "../../components/icons";

function getProjectSections(project) {
  return [...new Set((project.sections?.length ? project.sections : [project.section]).filter(Boolean))];
}

export function EmployeeEditor({
  employeeForm,
  formError,
  isEditing,
  savingEmployee,
  onChange,
  onClose,
  onSubmit
}) {
  return (
    <div className="modal-backdrop" role="presentation">
      <form className="contractor-editor employee-editor" onSubmit={onSubmit}>
        <div className="editor-head">
          <div>
            <span>{isEditing ? "Редактирование" : "Новый сотрудник"}</span>
            <h2>{isEditing ? "Данные сотрудника" : "Добавить сотрудника"}</h2>
          </div>

          <button type="button" className="icon-button" onClick={onClose}>
            ×
          </button>
        </div>

        {formError && <div className="form-error">{formError}</div>}

        <div className="form-grid">
          <label>
            <span>Фамилия</span>
            <input
              value={employeeForm.lastName}
              onChange={(event) => onChange("lastName", event.target.value)}
              placeholder="Иванов"
              required
            />
          </label>

          <label>
            <span>Имя</span>
            <input
              value={employeeForm.firstName}
              onChange={(event) => onChange("firstName", event.target.value)}
              placeholder="Иван"
              required
            />
          </label>

          <label>
            <span>Должность</span>
            <input
              value={employeeForm.position}
              onChange={(event) => onChange("position", event.target.value)}
              placeholder="Руководитель проекта"
            />
          </label>

          <label>
            <span>Email</span>
            <input
              type="email"
              value={employeeForm.email}
              onChange={(event) => onChange("email", event.target.value)}
              placeholder="name@example.ru"
            />
          </label>

          <label className="phone-with-extension">
            <span>Номер телефона</span>
            <div>
              <input
                value={employeeForm.phone}
                onChange={(event) => onChange("phone", event.target.value)}
                placeholder="+7 000 000 00 00"
              />
              <input
                value={employeeForm.extension}
                onChange={(event) => onChange("extension", event.target.value)}
                placeholder="доб."
              />
            </div>
          </label>

          <label>
            <span>Мобильный</span>
            <input
              value={employeeForm.mobile}
              onChange={(event) => onChange("mobile", event.target.value)}
              placeholder="+7 900 000 00 00"
            />
          </label>
        </div>

        <label className="form-wide">
          <span>Комментарий</span>
          <textarea
            value={employeeForm.comment}
            onChange={(event) => onChange("comment", event.target.value)}
            placeholder="Рабочие особенности, зона ответственности, удобное время связи"
          />
        </label>

        <div className="editor-actions">
          <button type="button" className="secondary" onClick={onClose}>
            Отмена
          </button>
          <button type="submit" className="primary" disabled={savingEmployee}>
            {savingEmployee ? "Сохранение..." : "Сохранить"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function RatingControl({ contractor, onRate }) {
  const [hoverRating, setHoverRating] = useState(null);
  const stats = getRatingStats(contractor);
  const displayRating = hoverRating ?? stats.average;
  const ratingPercent = `${Math.max(0, Math.min(5, displayRating)) * 20}%`;

  return (
    <div className="rating-row">
      <div
        className="star-meter"
        style={{ "--rating-percent": ratingPercent }}
        aria-label="Рейтинг подрядчика"
        onMouseLeave={() => setHoverRating(null)}
      >
        <div className="star-base">★★★★★</div>
        <div className="star-fill">★★★★★</div>
        <div className="star-hitboxes">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              type="button"
              key={value}
              aria-label={`${value} звезд`}
              onMouseEnter={() => setHoverRating(value)}
              onClick={() => onRate(value)}
            />
          ))}
        </div>
      </div>
      <strong>{stats.count ? stats.average.toFixed(1) : "—"}</strong>
    </div>
  );
}

export function CompanyMiniGrid({ contractors, favoriteIds, onOpen, onFavorite }) {
  if (contractors.length === 0) {
    return <div className="empty-inline">По текущему фильтру ничего не найдено</div>;
  }

  return (
    <section className="company-grid">
      {contractors.map((contractor) => {
        const stats = getRatingStats(contractor);
        const ratingPercent = `${Math.max(0, Math.min(5, stats.average)) * 20}%`;

        return (
          <article className="company-mini-card" key={contractor.id}>
            <button className="company-mini-main" onClick={() => onOpen(contractor)}>
              <div
                className={contractor.avatarUrl ? "chip-logo has-image" : "chip-logo"}
                style={
                  contractor.avatarUrl
                    ? { backgroundImage: `url(${contractor.avatarUrl})` }
                    : undefined
                }
              >
                {!contractor.avatarUrl && getInitials(contractor.name)}
              </div>
              <div>
                <strong>{contractor.name}</strong>
                <span>{contractor.subcategory}</span>
              </div>
            </button>
            <div className="company-mini-footer">
              <div className="star-meter compact" style={{ "--rating-percent": ratingPercent }}>
                <div className="star-base">★★★★★</div>
                <div className="star-fill">★★★★★</div>
              </div>
              {getWebsiteUrl(contractor.website) && (
                <a href={getWebsiteUrl(contractor.website)} target="_blank" rel="noreferrer">
                  <GlobeIcon />
                </a>
              )}
              <button
                className={
                  favoriteIds.includes(contractor.id)
                    ? "mini-favorite active"
                    : "mini-favorite"
                }
                title="В избранное"
                onClick={() => onFavorite(contractor.id)}
              >
                <BookmarkIcon />
              </button>
            </div>
          </article>
        );
      })}
    </section>
  );
}

export function DashboardHome({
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

export function NavigationIndex({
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

export function CompanyProfile({
  contractor,
  canEdit,
  favoriteIds,
  onAvatarChange,
  onFavorite,
  onEdit,
  onRate,
  onTagClick
}) {
  const [isShareOpen, setIsShareOpen] = useState(false);
  const shareRef = useRef(null);
  const shareUrl = getContractorShareUrl(contractor);
  const shareText = `${contractor.name}: ${shareUrl}`;

  useEffect(() => {
    function closeShare(event) {
      if (!shareRef.current?.contains(event.target)) {
        setIsShareOpen(false);
      }
    }

    document.addEventListener("click", closeShare);
    return () => document.removeEventListener("click", closeShare);
  }, []);

  async function handleShare(type) {
    if (type === "copy") {
      await navigator.clipboard?.writeText(shareUrl);
    }

    if (type === "outlook") {
      window.location.href = `mailto:?subject=${encodeURIComponent(contractor.name)}&body=${encodeURIComponent(shareText)}`;
    }

    if (type === "mattermost") {
      await navigator.clipboard?.writeText(shareText);
      window.location.href = "mattermost://";
    }

    if (type === "whatsapp") {
      window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank", "noreferrer");
    }

    if (type === "telegram") {
      window.open(
        `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(contractor.name)}`,
        "_blank",
        "noreferrer"
      );
    }

    if (type === "excel") {
      downloadContractorExcel(contractor);
    }

    setIsShareOpen(false);
  }

  return (
    <section className="profile-card">
      <div className="company-logo-wrap">
        <div
          className={contractor.avatarUrl ? "company-logo has-image" : "company-logo"}
          style={
            contractor.avatarUrl
              ? { backgroundImage: `url(${contractor.avatarUrl})` }
              : undefined
          }
        >
          {!contractor.avatarUrl && getInitials(contractor.name)}
        </div>
        {canEdit && (
          <label className="avatar-upload">
            Заменить логотип
            <input
              type="file"
              accept="image/*"
              onChange={onAvatarChange}
            />
          </label>
        )}
      </div>

      <div className="profile-info">
        <div className="title-row">
          <h2>{contractor.name}</h2>
          {contractor.verified && <span className="verified">✓</span>}
        </div>

        <p className="company-type">{contractor.type}</p>

        <div className="meta">
          <span><LocationIcon /> {contractor.city}</span>
          {getWebsiteUrl(contractor.website) ? (
            <a
              href={getWebsiteUrl(contractor.website)}
              target="_blank"
              rel="noreferrer"
            >
              <GlobeIcon /> {contractor.website}
            </a>
          ) : (
            <span><GlobeIcon /> {contractor.website}</span>
          )}
          <span>✉ {contractor.email}</span>
          <span>☎ {contractor.phone}</span>
        </div>

        <RatingControl contractor={contractor} onRate={(rating) => onRate(contractor, rating)} />

        <div className="tags">
          {contractor.tags.map((tag) => (
            <button type="button" key={tag} onClick={() => onTagClick?.(tag)}>
              {tag}
            </button>
          ))}
        </div>
      </div>

      <div className="actions">
        <a href={`mailto:${contractor.email}`} className="primary">
          Написать в Outlook
        </a>

        <button
          className={
            favoriteIds.includes(contractor.id)
              ? "secondary favorite-action active"
              : "secondary favorite-action"
          }
          onClick={() => onFavorite(contractor.id)}
        >
          <BookmarkIcon />
          {favoriteIds.includes(contractor.id) ? "В избранном" : "В избранное"}
        </button>

        <div className="share-wrap" ref={shareRef}>
          <button
            className="secondary share-action"
            onClick={() => setIsShareOpen((prev) => !prev)}
          >
            <PaperPlaneIcon />
            Поделиться
          </button>
          {isShareOpen && (
            <div className="share-menu">
              <button onClick={() => handleShare("copy")}>Скопировать ссылку</button>
              <button onClick={() => handleShare("outlook")}>Outlook</button>
              <button onClick={() => handleShare("mattermost")}>Mattermost</button>
              <button onClick={() => handleShare("whatsapp")}>WhatsApp</button>
              <button onClick={() => handleShare("telegram")}>Telegram</button>
              <button onClick={() => handleShare("excel")}>Excel</button>
            </div>
          )}
        </div>

        <button
          className="secondary"
          onClick={() => onEdit(contractor)}
        >
          Редактировать
        </button>
      </div>
    </section>
  );
}

export function ReviewDialog({ contractor, review, onChange, onClose, onPublish }) {
  if (!contractor || !review) return null;

  return (
    <div className="review-backdrop">
      <div className="review-dialog">
        <div className="editor-head">
          <div>
            <span>Оценка подрядчика</span>
            <h2>{contractor.name}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="review-stars">
          {"★".repeat(review.rating)}
          {"☆".repeat(5 - review.rating)}
        </div>
        <textarea
          value={review.text}
          onChange={(event) => onChange({ ...review, text: event.target.value })}
          placeholder="Можно оставить отзыв, а можно сразу опубликовать оценку..."
        />
        <div className="editor-actions">
          <button type="button" className="secondary" onClick={onClose}>
            Отмена
          </button>
          <button type="button" className="primary" onClick={onPublish}>
            Опубликовать
          </button>
        </div>
      </div>
    </div>
  );
}

export function ShareButton({ title, url, text, onExcel, iconOnly = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const shareRef = useRef(null);
  const shareText = text || `${title}: ${url}`;

  useEffect(() => {
    function closeShare(event) {
      if (!shareRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("click", closeShare);
    return () => document.removeEventListener("click", closeShare);
  }, []);

  async function handleShare(type) {
    if (type === "copy") {
      await navigator.clipboard?.writeText(url);
    }

    if (type === "outlook") {
      window.location.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(shareText)}`;
    }

    if (type === "mattermost") {
      await navigator.clipboard?.writeText(shareText);
      window.location.href = "mattermost://";
    }

    if (type === "whatsapp") {
      window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank", "noreferrer");
    }

    if (type === "telegram") {
      window.open(
        `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
        "_blank",
        "noreferrer"
      );
    }

    if (type === "excel") {
      onExcel?.();
    }

    setIsOpen(false);
  }

  return (
    <div className="share-wrap" ref={shareRef}>
      <button
        className={iconOnly ? "secondary share-action icon-only" : "secondary share-action"}
        onClick={() => setIsOpen((prev) => !prev)}
        title="Поделиться"
      >
        <PaperPlaneIcon />
        {!iconOnly && "Поделиться"}
      </button>
      {isOpen && (
        <div className="share-menu">
          <button onClick={() => handleShare("copy")}>Скопировать ссылку</button>
          <button onClick={() => handleShare("outlook")}>Outlook</button>
          <button onClick={() => handleShare("mattermost")}>Mattermost</button>
          <button onClick={() => handleShare("whatsapp")}>WhatsApp</button>
          <button onClick={() => handleShare("telegram")}>Telegram</button>
          <button onClick={() => handleShare("excel")}>Excel</button>
        </div>
      )}
    </div>
  );
}

export function ProjectBoard({ project, contractors, selectedContractor, onSelectContractor }) {
  const projectUrl =
    typeof window === "undefined"
      ? ""
      : `${window.location.origin}${window.location.pathname}#project=${encodeURIComponent(project?.id || "")}`;

  return (
    <section className="project-board">
      <div className="project-board-head">
        <div>
          <span className="eyebrow">{project?.code}</span>
          <h2>{project?.name}</h2>
          <p>{project?.city} · {getStatusLabel(project?.status)}</p>
        </div>
        <div className="project-head-actions">
          <ShareButton
            title={`${project?.code} ${project?.name}`}
            url={projectUrl}
            text={`${project?.code} ${project?.name}: ${projectUrl}`}
            onExcel={() => downloadContractorCollectionExcel(`${project?.code} ${project?.name}`, contractors)}
            iconOnly
          />
          <div className="project-total">
            <strong>{contractors.length}</strong>
            <span>подрядчиков</span>
          </div>
        </div>
      </div>

      <div className="section-grid">
        {projectSections.map((section) => {
          const sectionContractors = contractors.filter(
            (contractor) =>
              contractor.projectLink?.sections?.includes(section) ||
              contractor.projectLink?.section === section
          );

          return (
            <article className="section-card" key={section}>
              <div className="section-card-head">
                <strong>{section}</strong>
                <span>{sectionContractors.length}</span>
              </div>

              <div className="section-contractors">
                {sectionContractors.length > 0 ? (
                  sectionContractors.map((contractor) => (
                    <button
                      key={contractor.id}
                      className={
                        contractor.id === selectedContractor?.id
                          ? "section-contractor active"
                          : "section-contractor"
                      }
                      onClick={() => onSelectContractor(contractor.id)}
                    >
                      <span
                        className={contractor.avatarUrl ? "section-contractor-logo has-image" : "section-contractor-logo"}
                        style={
                          contractor.avatarUrl
                            ? { backgroundImage: `url(${contractor.avatarUrl})` }
                            : undefined
                        }
                      >
                        {!contractor.avatarUrl && getInitials(contractor.name)}
                      </span>
                      <div>
                        <strong>{contractor.name}</strong>
                        <small>{contractor.subcategory}</small>
                      </div>
                    </button>
                  ))
                ) : (
                  <p>Пока не назначено</p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function ContractorTabContent({
  activeTab,
  contractor,
  canEdit,
  currentUser,
  newNote,
  onNewNoteChange,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onAddEmployee,
  onEditEmployee,
  onDeleteEmployee,
  onDownloadDocument,
  onEdit,
  onSectionClick
}) {
  if (activeTab === "projects") {
    return (
      <section className="tab-surface single">
        <article className="panel">
          <h3>История проектов</h3>
          <div className="timeline expanded">
            {contractor.projects.length > 0 ? (
              contractor.projects.map((project) => (
                <div className="timeline-item" key={`${project.id}-${project.role}`}>
                  <div className="year">{project.year}</div>
                  <div className="dot" />
                  <div>
                    <strong>
                      {project.code} · {project.name}
                    </strong>
                    <p>
                      {project.section} · {project.role} · {project.status}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-inline">История проектов пока не заполнена</div>
            )}
          </div>
        </article>
      </section>
    );
  }

  if (activeTab === "cooperation") {
    return (
      <section className="tab-surface">
        <article className="panel">
          <h3>Сотрудничество</h3>
          <div className="details">
            <div>
              <span>Ответственные</span>
              <strong>
                {contractor.employees.map(getEmployeeName).join(", ") || "Не назначены"}
              </strong>
            </div>
            <div>
              <span>Статус</span>
              <strong>{contractor.verified ? "Проверен" : "Требует проверки"}</strong>
            </div>
            <div>
              <span>Проекты</span>
              <strong>{contractor.projectCodes.join(", ") || "Нет связей"}</strong>
            </div>
          </div>
        </article>

        <NotesPanel
          title="Заметки"
          contractor={contractor}
          notes={getPrivateNotes(contractor, currentUser)}
          privateHint
          newNote={newNote}
          onNewNoteChange={onNewNoteChange}
          onAddNote={onAddNote}
          onUpdateNote={onUpdateNote}
          onDeleteNote={onDeleteNote}
        />
      </section>
    );
  }

  if (activeTab === "documents") {
    const documents = ["Карточка подрядчика", "Лист согласования", "Контакты для проекта"];

    return (
      <section className="tab-surface single">
        <article className="panel">
          <h3>Документы</h3>
          <div className="document-grid">
            {documents.map((documentName) => (
              <div className="document-card" key={documentName}>
                <span>TXT</span>
                <strong>{documentName}</strong>
                <p>Формируется из текущих данных подрядчика.</p>
                <button onClick={() => onDownloadDocument(documentName)}>Скачать</button>
              </div>
            ))}
          </div>
        </article>
      </section>
    );
  }

  if (activeTab === "reviews") {
    return (
      <section className="tab-surface single">
        <NotesPanel
          title="Отзывы"
          contractor={contractor}
          notes={getReviews(contractor)}
          newNote={newNote}
          onNewNoteChange={onNewNoteChange}
          onAddNote={onAddNote}
          canAdd={false}
          emptyText="Отзывов пока нет"
        />
      </section>
    );
  }

  if (activeTab === "details") {
    return (
      <section className="tab-surface">
        <article className="panel">
          <h3>Детали</h3>
          <div className="details">
            <div>
              <span>Юридическое имя</span>
              <strong>{contractor.legalName || "—"}</strong>
            </div>
            <div>
              <span>ИНН</span>
              <strong>{contractor.inn || "—"}</strong>
            </div>
            <div>
              <span>Генеральный директор</span>
              <strong>{contractor.generalDirector || "—"}</strong>
            </div>
            <div>
              <span>СРО</span>
              <strong>{contractor.sroStatus || "—"}</strong>
            </div>
            <div>
              <span>Адрес</span>
              <strong>{contractor.address || contractor.city}</strong>
            </div>
            <div>
              <span>Email</span>
              <strong>{contractor.email}</strong>
            </div>
            <div>
              <span>Телефон</span>
              <strong>{contractor.phone}</strong>
            </div>
            <div>
              <span>Сайт</span>
              <strong>{contractor.website}</strong>
            </div>
          </div>
        </article>

        <article className="panel">
          <h3>Управление записью</h3>
          <p>{contractor.about}</p>
          <div className="panel-actions">
            <button className="secondary" onClick={onEdit}>Редактировать</button>
          </div>
        </article>
      </section>
    );
  }

  return (
    <section className="tab-surface">
      <EmployeesPanel
        contractor={contractor}
        canEdit={canEdit}
        onAddEmployee={onAddEmployee}
        onEditEmployee={onEditEmployee}
        onDeleteEmployee={onDeleteEmployee}
      />

      <article className="panel">
        <h3>Последние проекты</h3>
        <div className="timeline">
          {sortProjectsByNumberDesc(contractor.projects).slice(0, 4).map((project) => (
            <div className="timeline-item latest-project-item" key={`${project.id}-${project.name}`}>
              <div className="dot" />
              <div>
                <strong>{project.code} · {project.name}</strong>
                <div className="timeline-sections">
                  {getProjectSections(project).map((section) => (
                    <button
                      type="button"
                      key={section}
                      onClick={() => onSectionClick?.(section)}
                    >
                      {section}
                    </button>
                  ))}
                  <span>{project.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </article>

      <NotesPanel
        title="Заметки"
        contractor={contractor}
        notes={getPrivateNotes(contractor, currentUser)}
        privateHint
        newNote={newNote}
        onNewNoteChange={onNewNoteChange}
        onAddNote={onAddNote}
        onUpdateNote={onUpdateNote}
        onDeleteNote={onDeleteNote}
      />
    </section>
  );
}

export function NotesPanel({
  title,
  contractor,
  notes = contractor.notes,
  privateHint = false,
  canAdd = true,
  emptyText = "Заметок пока нет",
  newNote,
  onNewNoteChange,
  onAddNote,
  onUpdateNote,
  onDeleteNote
}) {
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingText, setEditingText] = useState("");

  return (
    <article className="panel">
      <h3>{title}</h3>
      {privateHint && (
        <p className="private-note-hint">Данные заметки видите только вы.</p>
      )}

      {canAdd && (
        <div className="note-form">
          <textarea
            value={newNote}
            onChange={(event) => onNewNoteChange(event.target.value)}
            placeholder="Добавить личную заметку..."
          />
          <button onClick={onAddNote}>Добавить</button>
        </div>
      )}

      <div className="notes">
        {notes.length > 0 ? (
          notes.map((note, index) => (
            <div className="note" key={note.id || `${note.date}-${index}`}>
              <div className="avatar">{getInitials(note.author)}</div>
              <div>
                <div className="note-head">
                  <strong>{note.author}</strong>
                  <span>{note.date}</span>
                </div>
                {editingNoteId === note.id ? (
                  <div className="note-edit">
                    <textarea
                      value={editingText}
                      onChange={(event) => setEditingText(event.target.value)}
                    />
                    <div>
                      <button
                        className="secondary compact"
                        onClick={() => {
                          setEditingNoteId(null);
                          setEditingText("");
                        }}
                      >
                        Отмена
                      </button>
                      <button
                        className="primary compact"
                        onClick={() => {
                          onUpdateNote?.(contractor.id, note.id, editingText);
                          setEditingNoteId(null);
                          setEditingText("");
                        }}
                      >
                        Сохранить
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {note.rating && (
                      <div className="note-rating">
                        {"★".repeat(note.rating)}
                        {"☆".repeat(5 - note.rating)}
                      </div>
                    )}
                    <p>{note.text}</p>
                    {!note.rating && (
                      <div className="note-actions">
                        <button
                          onClick={() => {
                            setEditingNoteId(note.id);
                            setEditingText(note.text);
                          }}
                        >
                          Изменить
                        </button>
                        <button onClick={() => onDeleteNote?.(contractor.id, note.id)}>
                          Удалить
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="empty-inline">{emptyText}</div>
        )}
      </div>
    </article>
  );
}

export function EmployeesPanel({
  contractor,
  canEdit,
  onAddEmployee,
  onEditEmployee,
  onDeleteEmployee
}) {
  const [openMenuId, setOpenMenuId] = useState(null);

  return (
    <article className="panel employees-panel">
      <div className="panel-head">
        <h3><TeamIcon /> Сотрудники</h3>
        <button className="secondary compact" onClick={onAddEmployee}>
          Добавить сотрудника
        </button>
      </div>

      <div className="employee-list">
        {contractor.employees.length > 0 ? (
          contractor.employees.map((employee) => (
            <div className="employee-card" key={employee.id}>
              <div className="employee-avatar">{getInitials(getEmployeeName(employee))}</div>
              <div className="employee-info">
                <div className="employee-title">
                  <strong>{getEmployeeName(employee)}</strong>
                  {employee.position && <span>{employee.position}</span>}
                </div>
                <div className="employee-contacts">
                  {employee.email && <a href={`mailto:${employee.email}`}>{employee.email}</a>}
                  {employee.phone && (
                    <span>
                      {employee.phone}
                      {employee.extension ? ` доб. ${employee.extension}` : ""}
                    </span>
                  )}
                  {employee.mobile && <span>{employee.mobile}</span>}
                </div>
                {employee.comment && <p>{employee.comment}</p>}
              </div>
              <div className="employee-menu-wrap">
                <button
                  type="button"
                  className="employee-menu-button"
                  onClick={() =>
                    setOpenMenuId((currentId) =>
                      currentId === employee.id ? null : employee.id
                    )
                  }
                  aria-label="Действия сотрудника"
                >
                  ⋮
                </button>
                {openMenuId === employee.id && (
                  <div className="employee-actions-menu">
                    <button
                      className="secondary compact"
                      onClick={() => {
                        setOpenMenuId(null);
                        onEditEmployee(employee);
                      }}
                    >
                      Изменить
                    </button>
                    {canEdit && (
                      <button
                        className="secondary danger compact"
                        onClick={() => {
                          setOpenMenuId(null);
                          onDeleteEmployee(employee.id);
                        }}
                      >
                        Удалить
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="empty-inline">Сотрудники пока не добавлены</div>
        )}
      </div>
    </article>
  );
}
