#!/usr/bin/env node
import { defineCommand, runMain } from "citty";
import packageJson from "../package.json" with { type: "json" };
import { addCommand } from "./commands/add";
import { diffCommand } from "./commands/diff";
import { initCommand } from "./commands/init";
import { listCommand } from "./commands/list";
import { themeCommand } from "./commands/theme";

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
    theme: themeCommand,
  },
});

runMain(main);
