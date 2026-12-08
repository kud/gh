---
"@kud/gh-ink": minor
"@kud/gh-cockpit": minor
---

An item extension can now say which rows it belongs on. `appliesTo(item, login)` is asked each time a row's action menu is built, and `false` keeps the verb out of that menu. Until now every item extension was listed on every row, so a verb that only makes sense on some, such as approving a pull request that is not yours, sat in the menu of your own PRs as a row that could only refuse. The check is sync and reads the row already in hand. It filters the menu only: the extension's key still reaches it on any row, so a verb that can be refused still says why when pressed. An extension that declares nothing is listed everywhere, as before.
