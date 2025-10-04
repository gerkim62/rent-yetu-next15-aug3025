<!-- IMPORTANT, IGNORING WILL THROW ERRORS -->

🚨 STRICT CODING RULES — NON-NEGOTIABLE 🚨

❌ as IS BANNED (unsafe casting)
❌ any IS BANNED (type safety killer)
❌ ! (non-null assertion) IS BANNED (dangerous assumptions)
❌ // @ts-ignore IS BANNED (silencing the compiler = silencing safety)
❌ // @ts-expect-error IS BANNED (lazy excuse for broken code)
❌ Function TYPE IS BANNED (too vague — define proper signatures)
❌ eval() IS BANNED (security risk, unnecessary)
❌ MAGIC NUMBERS ARE BANNED (use well-named constants instead)

⚠️ RULE: If you feel the urge to bypass the type system → you’re probably doing something wrong. Stop. Rethink. Refactor.


# 🚨 CODEBASE STRUCTURE & RULES 🚨

## 📂 Project Structure

* **`features/`** — each feature lives here

  * **`components/`** → React components for this feature
  * **`schemas/`** → Zod schemas (+ inferred types when needed)
  * **`server/`** → server-only functions (not actions)

    * 🔒 only callable from server code
    * usually for fetching data
  * **`actions/`** → safe client-callable actions

    * update or create resources from client components
  * **`search-params/`** → manages URL search params with `nuqs`

* **`services/`** → for services that are **not tied to a specific feature**

* **`shared/`** → reusable, shared features across the app

---

## ⚡ Actions vs Server Functions

* ✅ **Actions**

  * live in `features/<name>/actions`
  * created + called using `safe-action-client` from `/lib/safe-action`
  * called from **client**

* ✅ **Server Functions**

  * live in `features/<name>/server`
  * created using safe action (for validation & auth)
  * ❌ NOT called via `safe-action-client`
  * only used in **server code**

---

## 🔒 Safe Action Rules

* All **actions** and **server functions** must use **Zod validation**
* Must pass through **auth middleware** when required
* No bypassing validation or type safety

---

## 🎨 UI Rules

* ✅ Prefer **ShadCN components** over custom ones
* ✅ Use only **ShadCN color classnames**
* ❌ No arbitrary Tailwind classes

---

## 📏 General Coding Rules

* 🚫 **`as` is banned**
* 🚫 **`any` is banned**
* 🚫 **`!` (non-null assertion) is banned**
* 🚫 **`@ts-ignore` / `@ts-expect-error` are banned**
* 🚫 **Function** type is banned (define proper signatures)
* 🚫 **Magic numbers** are banned (use named constants)
* 🚫 **Eval** is banned
* ✅ Always follow `/eslint.config.mjs`

---

⚠️ **Bottom Line:**
Every line of code must be **type-safe, validated, consistent, and compliant**.

# If you see a violation of these rules, call it out immediately.
# No exceptions. No excuses.
# Your vigilance keeps our codebase safe and robust!

after changing code, run `pnpm lint for the changed files` to ensure compliance. and if it passes run lint for the whole codebase to ensure nothing else is broken. and if it passes, build the codebase to ensure nothing else is broken. and if it passes, git commit -m "your message" after git add . and then git push.


before writing any code, you must briefly acknowledge the rules above

it is not possible to import anything in /server and with "import server-only" in a client component "one with "use client" " at the top. this will throw errors

page.tsx must always be a server component. it cannot have "use client" at the top. if you need client functionality, create a separate component in components/ and import it into page.tsx

do not change database schema without approval. if you need to change it, ask first before doing so.


for audit purposes, all action messages when calling logAction must follow this format:
"[Action] [EntityType] '[EntityName]' (#[ID]) [Details]"
for example:
"Create Tenant 'John Doe' (#123) with email 'john.doe@example.com'"

the #ID is optional and can be omitted if there is no ID available, but Details is the mandatory field and must always be present. you can diff the object if it is an update action, or provide any other relevant information.

This is because we need to have a consistent format for logging actions across the codebase. This will make it easier to search and filter logs, and will also make it easier to understand what actions were taken and by whom. and also the user will not be able to view metadate, they can only view the action message. so the message must contain all relevant information. metadata is only for internal use.