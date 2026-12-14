interface ProjectActionLinksProps {
  githubUrl?: string;
  firmwareRepoUrl?: string;
  liveUrl?: string;
  docsUrl?: string;
  compact?: boolean;
}

export function ProjectActionLinks({
  githubUrl,
  firmwareRepoUrl,
  liveUrl,
  docsUrl,
  compact = false,
}: ProjectActionLinksProps) {
  const uniqueFirmwareRepo =
    firmwareRepoUrl && firmwareRepoUrl !== githubUrl ? firmwareRepoUrl : undefined;

  if (!githubUrl && !uniqueFirmwareRepo && !liveUrl && !docsUrl) {
    return null;
  }

  return (
    <div
      className={`project-actions-row${
        compact ? ' project-actions-row--compact' : ''
      }`}
    >
      {liveUrl ? (
        <a
          href={liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="project-btn project-btn--primary"
        >
          <span>Live Application</span>
          <span aria-hidden="true">↗</span>
        </a>
      ) : null}

      {githubUrl ? (
        <a
          href={githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`project-btn ${
            !liveUrl ? 'project-btn--primary' : 'project-btn--secondary'
          }`}
        >
          <span>View Source on GitHub</span>
          <span aria-hidden="true">↗</span>
        </a>
      ) : null}

      {uniqueFirmwareRepo ? (
        <a
          href={uniqueFirmwareRepo}
          target="_blank"
          rel="noopener noreferrer"
          className="project-btn project-btn--secondary"
        >
          <span>Firmware Repository</span>
          <span aria-hidden="true">↗</span>
        </a>
      ) : null}

      {docsUrl ? (
        <a
          href={docsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="project-btn project-btn--secondary"
        >
          <span>Documentation</span>
          <span aria-hidden="true">↗</span>
        </a>
      ) : null}
    </div>
  );
}
