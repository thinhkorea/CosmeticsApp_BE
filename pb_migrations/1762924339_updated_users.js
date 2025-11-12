/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("_pb_users_auth_")

  // remove field
  collection.fields.removeById("relation195266743")

  // remove field
  collection.fields.removeById("relation3845127662")

  // remove field
  collection.fields.removeById("relation1769007887")

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("_pb_users_auth_")

  // add field
  collection.fields.addAt(8, new Field({
    "cascadeDelete": false,
    "collectionId": "pbc_749661959",
    "hidden": false,
    "id": "relation195266743",
    "maxSelect": 1,
    "minSelect": 0,
    "name": "cart",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  // add field
  collection.fields.addAt(9, new Field({
    "cascadeDelete": false,
    "collectionId": "pbc_3527180448",
    "hidden": false,
    "id": "relation3845127662",
    "maxSelect": 999,
    "minSelect": 0,
    "name": "orders",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  // add field
  collection.fields.addAt(10, new Field({
    "cascadeDelete": false,
    "collectionId": "pbc_4163081445",
    "hidden": false,
    "id": "relation1769007887",
    "maxSelect": 999,
    "minSelect": 0,
    "name": "reviews",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  return app.save(collection)
})
