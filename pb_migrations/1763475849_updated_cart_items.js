/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1078244565")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.id = cart.user.id",
    "deleteRule": "@request.auth.id = cart.user.id",
    "listRule": "@request.auth.id = cart.user.id",
    "updateRule": "@request.auth.id = cart.user.id",
    "viewRule": "@request.auth.id = cart.user.id"
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1078244565")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.id = cart.users.id",
    "deleteRule": "@request.auth.id = cart.users.id",
    "listRule": "@request.auth.id = cart.users.id",
    "updateRule": "@request.auth.id = cart.users.id",
    "viewRule": "@request.auth.id = cart.users.id"
  }, collection)

  return app.save(collection)
})
