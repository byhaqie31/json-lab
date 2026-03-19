export const sampleJson = {
  project: "JSONLab",
  version: "1.0.0",
  description: "A developer-first JSON toolkit",
  isOpenSource: true,
  license: null,
  stats: {
    stars: 1284,
    forks: 203,
    contributors: 42,
    isActive: true
  },
  features: [
    "Beautify & Minify",
    "Real-time Validation",
    "Tree View",
    "Path Finder"
  ],
  config: {
    theme: "dark",
    indentSize: 2,
    autoFormat: false,
    maxFileSize: 10485760,
    supportedFormats: ["json", "jsonl", "json5"]
  },
  users: [
    {
      id: 1,
      name: "Alice Chen",
      email: "alice@example.com",
      role: "admin",
      "last-login": "2026-03-15T08:30:00Z",
      permissions: {
        read: true,
        write: true,
        delete: true
      },
      tags: ["core-team", "reviewer"]
    },
    {
      id: 2,
      name: "Bob Martinez",
      email: "bob@example.com",
      role: "editor",
      "last-login": "2026-03-14T14:22:00Z",
      permissions: {
        read: true,
        write: true,
        delete: false
      },
      tags: ["contributor"]
    }
  ],
  metadata: {
    createdAt: "2026-01-15",
    updatedAt: "2026-03-18",
    buildNumber: 847,
    pi: 3.14159,
    deprecated: false,
    notes: null
  }
}

export const sampleJsonString = JSON.stringify(sampleJson, null, 2)
