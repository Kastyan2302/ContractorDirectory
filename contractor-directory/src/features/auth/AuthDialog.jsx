import { getInitials } from "../contractors/model";

export default function AuthDialog({
  authMode,
  authForm,
  authError,
  authLoading,
  currentUser,
  canEdit,
  onChange,
  onClose,
  onModeChange,
  onSubmit,
  onLogout
}) {
  return (
    <div className="modal-backdrop auth-popover-backdrop" role="presentation">
      <div className="auth-dialog">
        <div className="editor-head">
          <div>
            <span>Аккаунт</span>
            <h2>{currentUser ? "Профиль пользователя" : "Вход и регистрация"}</h2>
          </div>

          <button type="button" className="icon-button" onClick={onClose}>
            ×
          </button>
        </div>

        {currentUser ? (
          <div className="auth-profile">
            <div className="auth-avatar">{getInitials(currentUser.name)}</div>
            <div>
              <strong>{currentUser.name}</strong>
              <span>{currentUser.email}</span>
              {authError && <div className="form-error inline">{authError}</div>}
              <p>
                {canEdit
                  ? "Можно редактировать карточки, сотрудников и аватарки."
                  : "Доступ только на просмотр. Для редактирования нужен email с metropolis-group.ru."}
              </p>
            </div>
            <button type="button" className="secondary" onClick={onLogout}>
              Выйти
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit}>
            <div className="auth-tabs">
              <button
                type="button"
                className={authMode === "login" ? "active" : ""}
                onClick={() => onModeChange("login")}
              >
                Вход
              </button>
              <button
                type="button"
                className={authMode === "register" ? "active" : ""}
                onClick={() => onModeChange("register")}
              >
                Регистрация
              </button>
            </div>

            {authError && <div className="form-error">{authError}</div>}

            {authMode === "register" && (
              <label className="form-wide">
                <span>Имя</span>
                <input
                  value={authForm.name}
                  onChange={(event) => onChange("name", event.target.value)}
                  placeholder="Имя пользователя"
                  required
                />
              </label>
            )}

            <label className="form-wide">
              <span>Email</span>
              <input
                type="email"
                value={authForm.email}
                onChange={(event) => onChange("email", event.target.value)}
                placeholder="name@metropolis-group.ru"
                required
              />
            </label>

            <label className="form-wide">
              <span>Пароль</span>
              <input
                type="password"
                value={authForm.password}
                onChange={(event) => onChange("password", event.target.value)}
                placeholder="Минимум 6 символов"
                minLength="6"
                required
              />
            </label>

            <div className="access-note">
              Регистрироваться можно с любым email. Редактирование доступно только
              аккаунтам, где в email есть metropolis-group.ru.
            </div>

            <div className="editor-actions">
              <button type="button" className="secondary" onClick={onClose}>
                Отмена
              </button>
              <button type="submit" className="primary" disabled={authLoading}>
                {authLoading
                  ? "Проверяем..."
                  : authMode === "register"
                    ? "Зарегистрироваться"
                    : "Войти"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
