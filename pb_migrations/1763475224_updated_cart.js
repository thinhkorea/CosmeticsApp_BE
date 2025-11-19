/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_749661959")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.id = users.id",
    "deleteRule": "@request.auth.id = users.id",
    "listRule": "@request.auth.id = users.id",
    "updateRule": "@request.auth.id = users.id",
    "viewRule": "@request.auth.id = users.id"
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_749661959")

  // update collection data
  unmarshal({
    "createRule": "",
    "deleteRule": "",
    "listRule": "",
    "updateRule": "",
    "viewRule": ""
  }, collection)

  return app.save(collection)
})
