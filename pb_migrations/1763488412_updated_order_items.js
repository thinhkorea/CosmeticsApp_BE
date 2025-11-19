/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_2456927940")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.id = order.user.id",
    "deleteRule": "@request.auth.id = order.user.id",
    "listRule": "@request.auth.id = order.user.id",
    "updateRule": "@request.auth.id = order.user.id",
    "viewRule": "@request.auth.id = order.user.id"
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_2456927940")

  // update collection data
  unmarshal({
    "createRule": null,
    "deleteRule": null,
    "listRule": null,
    "updateRule": null,
    "viewRule": null
  }, collection)

  return app.save(collection)
})
