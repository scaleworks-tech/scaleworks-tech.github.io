# Scaleworks Technology Partners website

A static site for GitHub Pages. No build step.

## Publish

1. Create a **public** GitHub repository named `<your-username>.github.io`.
   The site address will be `https://<your-username>.github.io`. For
   `scaleworks.github.io` you need an account or organisation called `scaleworks`.
2. Choose **Add file > Upload files** and drag in everything inside this folder
   (the contents, not the folder itself). Commit.
3. Open **Settings > Pages**. Under Source, choose **Deploy from a branch**, then
   `main` and `/ (root)`. Save. The site is usually live within a few minutes.

It also works in a repository with any other name, at
`https://<your-username>.github.io/<repository>/`.

## Before launch

The contact form opens the visitor's email app with their answers, addressed to the email in
`assets/config.js`. Add a phone number, booking link or form endpoint there if you want them.
The email also appears in the footer of each page.

## Edit

- Text: the `.html` file for that page. The header and footer repeat in each file.
- Colours: the variables at the top of `assets/style.css`.
- Hero diagram: `assets/site.js`.

Fonts (Newsreader and Instrument Sans) are bundled under the SIL Open Font License.
