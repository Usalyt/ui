#!/usr/bin/env node
import { defineCommand, runMain } from "citty";
import packageJson from "../package.json" with { type: "json" };
import { addCommand } from "./commands/add";
import { diffCommand } from "./commands/diff";
import { doctorCommand } from "./commands/doctor";
import { initCommand } from "./commands/init";
import { listCommand } from "./commands/list";
import { mcpCommand } from "./commands/mcp";
import { searchCommand } from "./commands/search";
import { themeCommand } from "./commands/theme";
import { viewCommand } from "./commands/view";

const main = defineCommand({
  meta: {
    name: "usalyt",
    version: packageJson.version,
    description: "Usalyt component distribution CLI",
  },
  subCommands: {
    init: initCommand,
    add: addCommand,
    diff: diffCommand,
    list: listCommand,
    search: searchCommand,
    view: viewCommand,
    doctor: doctorCommand,
    theme: themeCommand,
    mcp: mcpCommand,
  },
});

runMain(main);
