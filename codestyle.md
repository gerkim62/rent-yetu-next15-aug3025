usage of as, any, operator!, is banned.

each feature in the codebase is in a features/ folder
each feature may have
    compponents
    schemas -zod schema, may export infered types
    server - functions that run on the server. not server actions. these can only be called from server code, unlike actions which are called from client.. these are mostly for fetching data
    actions - they are called from client components to update or create resources
    search-params folder = responsive for loading and serializing search params using nuqs.


there is a services folder for any service which is not a feature
there is shared folder for shared features 

each action is created and called using the safe-action-client from /lib/safe-action
server-functions are created using safe action but not called using it since only called from server

safe-action is due to the need for validation using zod and auth middlewares

always write code that obeys /eslint.config.mjs

use shadcn components mostly when needed, not custom ones. do not use arbitrary tailwind, just shadcn color classnames instead
