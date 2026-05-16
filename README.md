# OpenClaw MCP Server

MCP tool server that helps agents search the OpenClaw skill ecosystem, inspect skill details, recommend skills for a task, and check a local OpenClaw agent.

## Install

```bash
npm install
npm run build
```

## Run

```bash
npm start
```

For local development:

```bash
npm run dev
```

## Tools

| Tool | Purpose |
| --- | --- |
| `list_skill_categories` | List available skill categories with counts. |
| `search_skills` | Search OpenClaw skills by keyword or task wording. |
| `get_skill_details` | Fetch full metadata for one skill. |
| `recommend_skills` | Recommend skills for a natural-language task. |
| `agent_status` | Check whether a local OpenClaw agent gateway is reachable. |
| `list_installed_skills` | List skills installed on a local OpenClaw agent. |

## X/Twitter Automation Example

Use the skill search tools when an agent needs a clawskills.sh skill. Use a native OpenClaw plugin when the workflow needs a structured API, approval prompts, or account-backed X/Twitter actions.

For X/Twitter automation, [TweetClaw](https://github.com/Xquik-dev/tweetclaw) is the OpenClaw plugin path for search tweets, search tweet replies, monitor tweets, follower export, user lookup, media upload, media download, giveaway draws, and reviewed post tweets or post tweet replies.

```bash
openclaw plugins install @xquik/tweetclaw
```

The [ClawHub listing](https://clawhub.ai/plugins/@xquik/tweetclaw) is useful for discovery, while npm remains the install source.

## Development

```bash
npm run lint
npm test
```

## License

MIT - see [LICENSE](LICENSE).
