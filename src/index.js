#!/usr/bin/env node

import { parseArgs } from "node:util";
import { formatISO, addDays } from "date-fns";
import { Notes } from "./notes.js";
import { Files } from "./files.js";
import { CalDAV } from "./caldav.js";
import { Shares } from "./shares.js";
import { Talk } from "./talk.js";
import { Contacts } from "./contacts.js";
import { Deck } from "./deck.js";
import { output, errorOutput } from "./utils.js";
import { validateConfig } from "./config.js";

/**
 * Resolve body content from --content or --content-file. The file form lets
 * callers hand multi-line content (Markdown tables with `|`, quotes, `>`)
 * without any shell quoting at all: write the file, pass its path.
 */
async function resolveContent(values) {
  if (values["content-file"]) {
    const fs = await import("node:fs");
    return fs.readFileSync(values["content-file"], "utf8");
  }
  return values.content;
}

const COMMON_OPTIONS = {
  id: { type: "string" },
  title: { type: "string" },
  content: { type: "string" },
  "content-file": { type: "string" },
  category: { type: "string" },
  name: { type: "string" },
  path: { type: "string" },
  query: { type: "string" },
  uid: { type: "string" },
  calendar: { type: "string" },
  addressbook: { type: "string" },
  due: { type: "string" },
  priority: { type: "string" },
  description: { type: "string" },
  location: { type: "string" },
  start: { type: "string" },
  end: { type: "string" },
  from: { type: "string" },
  to: { type: "string" },
  summary: { type: "string" },
  color: { type: "string" },
  type: { type: "string" },
  permissions: { type: "string" },
  password: { type: "string" },
  expire: { type: "string" },
  user: { type: "string" },
  group: { type: "string" },
  token: { type: "string" },
  limit: { type: "string" },
  "look-into-future": { type: "string" },
  message: { type: "string" },
  "reply-to": { type: "string" },
  "message-id": { type: "string" },
  emoji: { type: "string" },
  question: { type: "string" },
  options: { type: "string" },
  "poll-id": { type: "string" },
  "bot-id": { type: "string" },
  file: { type: "string" },
  source: { type: "string" },
  invite: { type: "string" },
  muted: { type: "string" },
  "notification-level": { type: "string" },
  "read-only": { type: "string" },
  listable: { type: "string" },
  favorite: { type: "string" },
  public: { type: "string" },
  "default-permissions": { type: "string" },
  output: { type: "string" },
  email: { type: "string" },
  "email-type": { type: "string" },
  phone: { type: "string" },
  "phone-type": { type: "string" },
  organization: { type: "string" },
  note: { type: "string" },
  bday: { type: "string" },
  anniversary: { type: "string" },
  url: { type: "string" },
  role: { type: "string" },
  address: { type: "string" },
  photo: { type: "string" },
  participant: { type: "string" },
  attendee: { type: "string" },
  method: { type: "string" },
  "option-ids": { type: "string" },
  "remote-user": { type: "string" },
  board: { type: "string" },
  stack: { type: "string" },
  card: { type: "string" },
  "to-stack": { type: "string" },
  label: { type: "string" },
  order: { type: "string" },
  details: { type: "string" },
  archived: { type: "string" },
};

async function main() {
  validateConfig();

  const args = process.argv.slice(2);
  const command = args[0];
  const subCommand = args[1];
  const flagArgs = args.slice(2);

  if (!command) {
    console.log(
      "Usage: node index.js <notes|files|calendar|calendars|tasks|talk|contacts|addressbooks|shares|deck> <subcommand> [options]",
    );
    return;
  }

  let values;
  try {
    const parsed = parseArgs({
      args: flagArgs,
      options: COMMON_OPTIONS,
      allowPositionals: false,
    });
    values = parsed.values;
  } catch (e) {
    errorOutput(new Error(`Invalid arguments: ${e.message}`));
    return;
  }

  try {
    switch (command) {
      case "notes":
        await handleNotes(subCommand, values);
        break;
      case "files":
        await handleFiles(subCommand, values);
        break;
      case "calendar":
        await handleCalendar(subCommand, values);
        break;
      case "tasks":
        await handleTasks(subCommand, values);
        break;
      case "calendars":
        await handleCalendars(subCommand, values);
        break;
      case "addressbooks":
        await handleAddressBooks(subCommand, values);
        break;
      case "shares":
        await handleShares(subCommand, values);
        break;
      case "talk":
        await handleTalk(subCommand, values);
        break;
      case "contacts":
        await handleContacts(subCommand, values);
        break;
      case "deck":
        await handleDeck(subCommand, values);
        break;
      default:
        console.log(
          "Usage: node index.js <notes|files|calendar|calendars|tasks|talk|contacts|addressbooks|shares|deck> <subcommand> [options]",
        );
    }
  } catch (err) {
    errorOutput(err);
  }
}

async function handleNotes(subCommand, values) {
  switch (subCommand) {
    case "list":
      output(await Notes.list());
      break;
    case "get": {
      if (!values.id) throw new Error("Missing --id");
      output(await Notes.get(values.id));
      break;
    }
    case "create": {
      if (!values.title || !values.content) {
        throw new Error("Missing --title or --content arguments");
      }
      output(await Notes.create(values.title, values.content, values.category));
      break;
    }
    case "edit": {
      if (!values.id) throw new Error("Missing --id");
      output(
        await Notes.update(
          values.id,
          values.title,
          values.content,
          values.category,
        ),
      );
      break;
    }
    case "delete": {
      if (!values.id) throw new Error("Missing --id");
      output(await Notes.delete(values.id));
      break;
    }
    case "list-categories":
      output(await Notes.listCategories());
      break;
    case "create-category": {
      if (!values.name) throw new Error("Missing --name");
      output(await Notes.createCategory(values.name));
      break;
    }
    case "delete-category": {
      if (!values.name) throw new Error("Missing --name");
      output(await Notes.deleteCategory(values.name));
      break;
    }
    case "history": {
      if (!values.id) throw new Error("Missing --id");
      output(await Notes.getNoteHistory(values.id));
      break;
    }
    case "backup": {
      const backup = await Notes.getBackup();
      if (values.output) {
        const fs = await import("node:fs");
        fs.writeFileSync(values.output, JSON.stringify(backup, null, 2));
        output({ status: "backup-written", path: values.output });
      } else {
        output(backup);
      }
      break;
    }
    default:
      throw new Error("Unknown notes command");
  }
}

async function handleFiles(subCommand, values) {
  switch (subCommand) {
    case "list":
      output(await Files.list(values.path || "/"));
      break;
    case "search": {
      if (!values.query) throw new Error("Missing --query");
      output(await Files.search(values.query));
      break;
    }
    case "upload": {
      if (!values.path) throw new Error("Missing --path");
      const content = await resolveContent(values);
      if (content === undefined) throw new Error("Missing --content or --content-file");
      output(await Files.upload(values.path, content));
      break;
    }
    case "get": {
      if (!values.path) throw new Error("Missing --path");
      output(await Files.get(values.path));
      break;
    }
    case "delete": {
      if (!values.path) throw new Error("Missing --path");
      output(await Files.delete(values.path));
      break;
    }
    default:
      throw new Error("Unknown files command");
  }
}

async function handleCalendar(subCommand, values) {
  switch (subCommand) {
    case "list": {
      const start = values.from || formatISO(new Date());
      const end = values.to || formatISO(addDays(new Date(), 7));
      output(await CalDAV.getEvents(start, end));
      break;
    }
    case "create": {
      if (!values.summary) throw new Error("Missing --summary");
      if (!values.start) throw new Error("Missing --start");
      if (!values.end) throw new Error("Missing --end");
      output(
        await CalDAV.createEvent(
          values.summary,
          values.start,
          values.end,
          values.calendar,
          values.description,
          values.location,
        ),
      );
      break;
    }
    case "edit": {
      if (!values.uid) throw new Error("Missing --uid");
      const updates = {};
      if (values.summary !== undefined) updates.summary = values.summary;
      if (values.start !== undefined) updates.start = values.start;
      if (values.end !== undefined) updates.end = values.end;
      if (values.description !== undefined)
        updates.description = values.description;
      if (values.location !== undefined) updates.location = values.location;
      output(await CalDAV.updateEvent(values.uid, values.calendar, updates));
      break;
    }
    case "delete": {
      if (!values.uid) throw new Error("Missing --uid");
      output(await CalDAV.deleteEvent(values.uid, values.calendar));
      break;
    }
    case "get-color": {
      const calendar = await CalDAV.getCalendar(values.calendar, "VEVENT");
      output(await CalDAV.getCalendarColor(calendar.url));
      break;
    }
    case "set-color": {
      if (!values.color) throw new Error("Missing --color");
      const calendar = await CalDAV.getCalendar(values.calendar, "VEVENT");
      output(await CalDAV.setCalendarColor(calendar.url, values.color));
      break;
    }
    default:
      throw new Error("Unknown calendar command");
  }
}

async function handleTasks(subCommand, values) {
  switch (subCommand) {
    case "list":
      output(await CalDAV.getTodos(values.calendar));
      break;
    case "create": {
      if (!values.title) throw new Error("Missing --title");
      output(
        await CalDAV.createTask(
          values.title,
          values.calendar,
          values.due,
          values.priority,
          values.description,
        ),
      );
      break;
    }
    case "edit": {
      if (!values.uid) throw new Error("Missing --uid");
      const updates = {};
      if (values.title !== undefined) updates.title = values.title;
      if (values.due !== undefined) updates.dueDate = values.due;
      if (values.priority !== undefined) updates.priority = values.priority;
      if (values.description !== undefined)
        updates.description = values.description;
      output(await CalDAV.updateTask(values.uid, values.calendar, updates));
      break;
    }
    case "delete": {
      if (!values.uid) throw new Error("Missing --uid");
      output(await CalDAV.deleteTask(values.uid, values.calendar));
      break;
    }
    case "complete": {
      if (!values.uid) throw new Error("Missing --uid");
      output(await CalDAV.completeTask(values.uid, values.calendar));
      break;
    }
    case "get-color": {
      const calendar = await CalDAV.getCalendar(values.calendar, "VTODO");
      output(await CalDAV.getCalendarColor(calendar.url));
      break;
    }
    case "set-color": {
      if (!values.color) throw new Error("Missing --color");
      const calendar = await CalDAV.getCalendar(values.calendar, "VTODO");
      output(await CalDAV.setCalendarColor(calendar.url, values.color));
      break;
    }
    default:
      throw new Error("Unknown tasks command");
  }
}

async function handleCalendars(subCommand, values) {
  switch (subCommand) {
    case "list": {
      let componentType = null;
      if (values.type === "tasks") componentType = "VTODO";
      else if (values.type === "events") componentType = "VEVENT";
      const calendars = await CalDAV.findCalendars(componentType);
      output(
        calendars.map((c) => ({
          name: c.displayname,
          type: c.componentType === "VTODO" ? "tasks" : "events",
        })),
      );
      break;
    }
    default:
      throw new Error("Unknown calendars command");
  }
}

async function handleAddressBooks(subCommand, values) {
  switch (subCommand) {
    case "list": {
      const addressBooks = await Contacts.findAddressBooks();
      output(addressBooks.map((a) => ({ name: a.displayname })));
      break;
    }
    default:
      throw new Error("Unknown addressbooks command");
  }
}

async function handleShares(subCommand, values) {
  switch (subCommand) {
    case "create-link": {
      if (!values.path) throw new Error("Missing --path");
      output(
        await Shares.createLink({
          path: values.path,
          permissions: values.permissions || "read",
          password: values.password || null,
          expireDate: values.expire || null,
        }),
      );
      break;
    }
    case "list":
      output(await Shares.list({ path: values.path || null }));
      break;
    case "create-user": {
      if (!values.path) throw new Error("Missing --path");
      if (!values.user) throw new Error("Missing --user");
      output(
        await Shares.createUserShare({
          path: values.path,
          user: values.user,
          permissions: values.permissions || "read",
          expireDate: values.expire || null,
        }),
      );
      break;
    }
    case "create-group": {
      if (!values.path) throw new Error("Missing --path");
      if (!values.group) throw new Error("Missing --group");
      output(
        await Shares.createGroupShare({
          path: values.path,
          group: values.group,
          permissions: values.permissions || "read",
          expireDate: values.expire || null,
        }),
      );
      break;
    }
    case "create-remote": {
      if (!values.path) throw new Error("Missing --path");
      if (!values["remote-user"]) throw new Error("Missing --remote-user");
      output(
        await Shares.createRemoteShare({
          path: values.path,
          remoteUser: values["remote-user"],
          permissions: values.permissions,
          expireDate: values.expire,
        }),
      );
      break;
    }
    case "create-chat": {
      if (!values.path) throw new Error("Missing --path");
      if (!values.token) throw new Error("Missing --token");
      output(
        await Shares.createChatShare({
          path: values.path,
          roomToken: values.token,
          permissions: values.permissions,
        }),
      );
      break;
    }
    case "delete": {
      if (!values.id) throw new Error("Missing --id");
      output(await Shares.delete({ id: values.id }));
      break;
    }
    default:
      throw new Error("Unknown shares command");
  }
}

function buildTalkSettings(values) {
  const settings = {};
  if (values.muted !== undefined)
    settings.muted = values.muted === "1" || values.muted === "true";
  if (values["notification-level"] !== undefined)
    settings.notificationLevel = values["notification-level"];
  if (values["read-only"] !== undefined)
    settings.readOnly =
      values["read-only"] === "1" || values["read-only"] === "true";
  if (values.listable !== undefined)
    // Talk expects a numeric scope (0=none, 1=regular users, 2=everyone);
    // do not coerce to boolean or scope 2 would collapse to 0.
    settings.listable = parseInt(values.listable, 10);
  if (values.favorite !== undefined)
    settings.favorite = values.favorite === "1" || values.favorite === "true";
  if (values.public !== undefined)
    settings.public = values.public === "1" || values.public === "true";
  if (values["default-permissions"] !== undefined)
    settings.defaultPermissions = values["default-permissions"];
  if (values.password !== undefined) settings.password = values.password;
  return settings;
}

async function handleTalk(subCommand, values) {
  switch (subCommand) {
    case "list":
      output(await Talk.listConversations());
      break;
    case "create": {
      if (!values.name) throw new Error("Missing --name");
      const options = {};
      if (values.description) options.description = values.description;
      if (values.password) options.password = values.password;
      output(
        await Talk.createConversation(
          values.name,
          values.type || "group",
          values.invite || null,
          options,
        ),
      );
      break;
    }
    case "delete": {
      if (!values.token) throw new Error("Missing --token");
      output(await Talk.deleteConversation(values.token));
      break;
    }
    case "get": {
      if (!values.token) throw new Error("Missing --token");
      output(await Talk.getConversation(values.token));
      break;
    }
    case "messages": {
      if (!values.token) throw new Error("Missing --token");
      const limit = values.limit ? parseInt(values.limit, 10) : 50;
      const lookIntoFuture = values["look-into-future"]
        ? parseInt(values["look-into-future"], 10)
        : 0;
      output(
        await Talk.listMessages(values.token, {
          limit,
          lookIntoFuture,
          setReadMarker: true,
        }),
      );
      break;
    }
    case "send": {
      if (!values.token) throw new Error("Missing --token");
      if (!values.message) throw new Error("Missing --message");
      const replyTo = values["reply-to"]
        ? parseInt(values["reply-to"], 10)
        : null;
      output(await Talk.sendMessage(values.token, values.message, replyTo));
      break;
    }
    case "delete-message": {
      if (!values.token) throw new Error("Missing --token");
      if (!values["message-id"]) throw new Error("Missing --message-id");
      output(
        await Talk.deleteMessage(
          values.token,
          parseInt(values["message-id"], 10),
        ),
      );
      break;
    }
    case "edit-message": {
      if (!values.token) throw new Error("Missing --token");
      if (!values["message-id"]) throw new Error("Missing --message-id");
      if (!values.message) throw new Error("Missing --message");
      output(
        await Talk.editMessage(
          values.token,
          parseInt(values["message-id"], 10),
          values.message,
        ),
      );
      break;
    }
    case "add-participant": {
      if (!values.token) throw new Error("Missing --token");
      if (!values.user) throw new Error("Missing --user");
      output(
        await Talk.addParticipant(
          values.token,
          values.user,
          values.source || "users",
        ),
      );
      break;
    }
    case "enable-bot": {
      if (!values.token) throw new Error("Missing --token");
      if (!values["bot-id"]) throw new Error("Missing --bot-id");
      output(
        await Talk.enableBotInConversation(
          values.token,
          parseInt(values["bot-id"], 10),
        ),
      );
      break;
    }
    case "disable-bot": {
      if (!values.token) throw new Error("Missing --token");
      if (!values["bot-id"]) throw new Error("Missing --bot-id");
      output(
        await Talk.disableBotInConversation(
          values.token,
          parseInt(values["bot-id"], 10),
        ),
      );
      break;
    }
    case "upload-file": {
      if (!values.token) throw new Error("Missing --token");
      if (!values.file) throw new Error("Missing --file");
      const content = await resolveContent(values);
      if (content === undefined) {
        throw new Error("Missing --content or --content-file");
      }
      output(
        await Talk.uploadFileToConversation(
          values.token,
          values.file,
          content,
        ),
      );
      break;
    }
    case "add-reaction": {
      if (!values.token) throw new Error("Missing --token");
      if (!values["message-id"]) throw new Error("Missing --message-id");
      if (!values.emoji) throw new Error("Missing --emoji");
      output(
        await Talk.addReaction(
          values.token,
          parseInt(values["message-id"], 10),
          values.emoji,
        ),
      );
      break;
    }
    case "delete-reaction": {
      if (!values.token) throw new Error("Missing --token");
      if (!values["message-id"]) throw new Error("Missing --message-id");
      if (!values.emoji) throw new Error("Missing --emoji");
      output(
        await Talk.deleteReaction(
          values.token,
          parseInt(values["message-id"], 10),
          values.emoji,
        ),
      );
      break;
    }
    case "list-reactions": {
      if (!values.token) throw new Error("Missing --token");
      if (!values["message-id"]) throw new Error("Missing --message-id");
      output(
        await Talk.listReactions(
          values.token,
          parseInt(values["message-id"], 10),
        ),
      );
      break;
    }
    case "create-poll": {
      if (!values.token) throw new Error("Missing --token");
      if (!values.question) throw new Error("Missing --question");
      if (!values.options) throw new Error("Missing --options");
      const opts = values.options.split(",").map((o) => o.trim());
      output(await Talk.createPoll(values.token, values.question, opts));
      break;
    }
    case "get-poll": {
      if (!values.token) throw new Error("Missing --token");
      if (!values["poll-id"]) throw new Error("Missing --poll-id");
      output(await Talk.getPoll(values.token, values["poll-id"]));
      break;
    }
    case "close-poll": {
      if (!values.token) throw new Error("Missing --token");
      if (!values["poll-id"]) throw new Error("Missing --poll-id");
      output(await Talk.closePoll(values.token, values["poll-id"]));
      break;
    }
    case "get-poll-results": {
      if (!values.token) throw new Error("Missing --token");
      if (!values["poll-id"]) throw new Error("Missing --poll-id");
      output(await Talk.getPollResults(values.token, values["poll-id"]));
      break;
    }
    case "list-bots": {
      const token = values.token || null;
      output(await Talk.listBots(token));
      break;
    }
    case "get-settings": {
      if (!values.token) throw new Error("Missing --token");
      output(await Talk.getSettings(values.token));
      break;
    }
    case "update-settings": {
      if (!values.token) throw new Error("Missing --token");
      output(
        await Talk.updateSettings(values.token, buildTalkSettings(values)),
      );
      break;
    }
    case "get-guest-settings": {
      if (!values.token) throw new Error("Missing --token");
      output(await Talk.getGuestSettings(values.token));
      break;
    }
    case "update-guest-settings": {
      if (!values.token) throw new Error("Missing --token");
      output(
        await Talk.updateGuestSettings(values.token, buildTalkSettings(values)),
      );
      break;
    }
    case "participants": {
      if (!values.token) throw new Error("Missing --token");
      output(await Talk.listParticipants(values.token));
      break;
    }
    case "join": {
      if (!values.token) throw new Error("Missing --token");
      output(await Talk.joinConversation(values.token));
      break;
    }
    case "leave": {
      if (!values.token) throw new Error("Missing --token");
      output(await Talk.leaveConversation(values.token));
      break;
    }
    case "remove-participant": {
      if (!values.token) throw new Error("Missing --token");
      if (!values.participant)
        throw new Error("Missing --participant (attendee ID)");
      output(
        await Talk.removeParticipant(
          values.token,
          parseInt(values.participant, 10),
        ),
      );
      break;
    }
    case "promote": {
      if (!values.token) throw new Error("Missing --token");
      if (!values.attendee) throw new Error("Missing --attendee (attendee ID)");
      output(
        await Talk.promoteParticipant(
          values.token,
          parseInt(values.attendee, 10),
        ),
      );
      break;
    }
    case "demote": {
      if (!values.token) throw new Error("Missing --token");
      if (!values.attendee) throw new Error("Missing --attendee (attendee ID)");
      output(
        await Talk.demoteParticipant(
          values.token,
          parseInt(values.attendee, 10),
        ),
      );
      break;
    }
    case "set-participant-permissions": {
      if (!values.token) throw new Error("Missing --token");
      if (!values.attendee) throw new Error("Missing --attendee (attendee ID)");
      if (!values.permissions)
        throw new Error("Missing --permissions (bitmask)");
      output(
        await Talk.updateParticipantPermissions(
          values.token,
          parseInt(values.attendee, 10),
          values.method || "set",
          parseInt(values.permissions, 10),
        ),
      );
      break;
    }
    case "vote-poll": {
      if (!values.token) throw new Error("Missing --token");
      if (!values["poll-id"]) throw new Error("Missing --poll-id");
      if (!values["option-ids"])
        throw new Error("Missing --option-ids (comma-separated, e.g. 1,2)");
      const ids = values["option-ids"]
        .split(",")
        .map((s) => parseInt(s.trim(), 10))
        .filter((n) => !Number.isNaN(n));
      output(await Talk.votePoll(values.token, values["poll-id"], ids));
      break;
    }
    case "unvote-poll": {
      if (!values.token) throw new Error("Missing --token");
      if (!values["poll-id"]) throw new Error("Missing --poll-id");
      output(await Talk.unvotePoll(values.token, values["poll-id"]));
      break;
    }
    case "get-avatar": {
      if (!values.token) throw new Error("Missing --token");
      output(await Talk.getAvatar(values.token, values.output || null));
      break;
    }
    case "set-avatar": {
      if (!values.token) throw new Error("Missing --token");
      if (!values.file) throw new Error("Missing --file (image path)");
      output(await Talk.setAvatar(values.token, values.file));
      break;
    }
    case "delete-avatar": {
      if (!values.token) throw new Error("Missing --token");
      output(await Talk.deleteAvatar(values.token));
      break;
    }
    default:
      throw new Error("Unknown talk command");
  }
}

async function handleContacts(subCommand, values) {
  switch (subCommand) {
    case "list":
      output(await Contacts.list(values.addressbook));
      break;
    case "get": {
      if (!values.uid) throw new Error("Missing --uid");
      output(await Contacts.get(values.uid, values.addressbook));
      break;
    }
    case "search": {
      if (!values.query) throw new Error("Missing --query");
      output(await Contacts.search(values.query, values.addressbook));
      break;
    }
    case "create": {
      if (!values.name) throw new Error("Missing --name");
      const options = {};
      if (values.email) options.email = values.email;
      if (values["email-type"]) options.emailType = values["email-type"];
      if (values.phone) options.phone = values.phone;
      if (values["phone-type"]) options.phoneType = values["phone-type"];
      if (values.organization) options.organization = values.organization;
      if (values.title) options.title = values.title;
      if (values.note) options.note = values.note;
      if (values.bday) options.bday = values.bday;
      if (values.anniversary) options.anniversary = values.anniversary;
      if (values.url) options.url = values.url;
      if (values.role) options.role = values.role;
      if (values.address) options.address = values.address;
      if (values.photo) options.photo = values.photo;
      output(await Contacts.create(values.name, values.addressbook, options));
      break;
    }
    case "edit": {
      if (!values.uid) throw new Error("Missing --uid");
      const updates = {};
      if (values.name !== undefined) updates.fullName = values.name;
      if (values.email !== undefined) updates.email = values.email;
      if (values.phone !== undefined) updates.phone = values.phone;
      if (values.organization !== undefined)
        updates.organization = values.organization;
      if (values.title !== undefined) updates.title = values.title;
      if (values.note !== undefined) updates.note = values.note;
      if (values.bday !== undefined) updates.bday = values.bday;
      if (values.anniversary !== undefined)
        updates.anniversary = values.anniversary;
      if (values.url !== undefined) updates.url = values.url;
      if (values.role !== undefined) updates.role = values.role;
      if (values.address !== undefined) updates.address = values.address;
      if (values.photo !== undefined) updates.photo = values.photo;
      output(await Contacts.update(values.uid, values.addressbook, updates));
      break;
    }
    case "photo": {
      if (!values.uid) throw new Error("Missing --uid");
      output(
        await Contacts.getPhoto(
          values.uid,
          values.addressbook,
          values.output || null,
        ),
      );
      break;
    }
    case "delete": {
      if (!values.uid) throw new Error("Missing --uid");
      output(await Contacts.delete(values.uid, values.addressbook));
      break;
    }
    default:
      throw new Error("Unknown contacts command");
  }
}

async function handleDeck(subCommand, values) {
  const boolish = (v, dflt = false) =>
    v === undefined ? dflt : v === "1" || v === "true";
  switch (subCommand) {
    case "boards":
      output(await Deck.listBoards({ details: boolish(values.details) }));
      break;
    case "board":
      output(await Deck.getBoard(values.board));
      break;
    case "create-board":
      output(await Deck.createBoard(values.title, values.color));
      break;
    case "update-board":
      output(
        await Deck.updateBoard(values.board, {
          title: values.title,
          color: values.color,
          archived: values.archived,
        }),
      );
      break;
    case "delete-board":
      output(await Deck.deleteBoard(values.board));
      break;
    case "undo-delete-board":
      output(await Deck.undoDeleteBoard(values.board));
      break;

    case "stacks":
      output(await Deck.listStacks(values.board));
      break;
    case "create-stack":
      output(await Deck.createStack(values.board, values.title, values.order));
      break;
    case "delete-stack":
      output(await Deck.deleteStack(values.board, values.stack));
      break;

    case "list":
      output(await Deck.listCards(values.board, values.stack));
      break;
    case "card":
      output(await Deck.getCard(values.board, values.card));
      break;
    case "create":
      output(
        await Deck.createCard(values.board, values.stack, {
          title: values.title,
          content: values.content,
          due: values.due,
          order: values.order,
        }),
      );
      break;
    case "edit":
      output(
        await Deck.updateCard(values.board, values.card, {
          title: values.title,
          content: values.content,
          due: values.due,
          order: values.order,
          type: values.type,
          color: values.color,
        }),
      );
      break;
    case "move":
      if (!values["to-stack"])
        throw new Error("Missing --to-stack (id or title of target stack)");
      output(await Deck.moveCard(values.board, values.card, values["to-stack"], values.order));
      break;
    case "complete":
      output(await Deck.completeCard(values.card));
      break;
    case "uncomplete":
      output(await Deck.uncompleteCard(values.card));
      break;
    case "archive":
      output(await Deck.archiveCard(values.card));
      break;
    case "unarchive":
      output(await Deck.unarchiveCard(values.card));
      break;
    case "delete":
      output(await Deck.deleteCard(values.board, values.card));
      break;

    case "labels":
      output(await Deck.listLabels(values.board));
      break;
    case "create-label":
      output(await Deck.createLabel(values.board, values.title, values.color));
      break;
    case "update-label":
      output(
        await Deck.updateLabel(values.board, values.label, {
          title: values.title,
          color: values.color,
        }),
      );
      break;
    case "delete-label":
      output(await Deck.deleteLabel(values.board, values.label));
      break;
    case "assign-label":
      if (!values.label) throw new Error("Missing --label (id or title)");
      output(
        await Deck.assignLabel(values.board, values.card, values.label),
      );
      break;
    case "unassign-label":
      if (!values.label) throw new Error("Missing --label (id or title)");
      output(
        await Deck.unassignLabel(values.board, values.card, values.label),
      );
      break;

    case "assign":
      output(await Deck.assignUser(values.board, values.card, values.user));
      break;
    case "unassign":
      output(await Deck.unassignUser(values.board, values.card, values.user));
      break;

    default:
      throw new Error(`Unknown deck subcommand: ${subCommand}`);
  }
}

main();
