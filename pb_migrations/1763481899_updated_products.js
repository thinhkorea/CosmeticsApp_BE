/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_4092854851")

  // remove field
  collection.fields.removeById("relation195266743")

  // remove field
  collection.fields.removeById("relation1769007887")

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_4092854851")

  // add field
  collection.fields.addAt(11, new Field({
    "cascadeDelete": false,
    "collectionId": "pbc_749661959",
    "hidden": false,
    "id": "relation195266743",
    "maxSelect": 999,
    "minSelect": 0,
    "name": "cart",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  // add field
  collection.fields.addAt(12, new Field({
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
