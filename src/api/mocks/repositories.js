// Synthetic fixtures use the same DTO as the live Platform API.
export const mockRepositories = [
  { id: 101, name: "project", full_name: "example/project", default_branch: "main", private: true, owner_login: "example", html_url: "https://github.com/example/project", description: "Example API service." },
  { id: 102, name: "repo", full_name: "other/repo", default_branch: "main", private: false, owner_login: "other", html_url: "https://github.com/other/repo", description: "Example data pipeline." },
  { id: 103, name: "tools", full_name: "infra/tools", default_branch: "main", private: true, owner_login: "infra", html_url: "https://github.com/infra/tools", description: "Example deployment configuration." },
];
