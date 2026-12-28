# Generic UI template cleanup

The UI generator must be built on a generic template first and foremost. Existing examples and images still require the cleanup below.

- [ ] Reword or replace all references to Early EC, Climavision, Athena, and related product or organization names throughout instructions, HTML, JavaScript, CSS, filenames, navigation, accessibility text, exports, and metadata. Review other domain-specific keywords such as EPS, GWHDD, PWCDD, weather, forecasting, and energy; keep only terms appropriate to a generic example.
- [ ] Establish a neutral base template with reusable panels, controls, typography, theme behavior, navigation, and clearly labeled synthetic sample data.
- [ ] Replace product logos, forecast maps, and other domain-specific imagery with generic assets. Regenerate every reference screenshot from the generic HTML, including light and dark variants; changing filenames or surrounding text alone is insufficient.
- [ ] Bring all existing templates, example files, copied source files, and reference images into alignment with that generic base.
- [ ] Require any additional reference image or HTML example to follow the same generic template before it is used as a reusable reference.
- [ ] Verify visible text and embedded assets as well as source keywords, links, controls, theme states, and viewport fit. Mark cleanup complete only after the examples and images are generic.

The portable example source is in `skills/smart-ui-generator/assets/source/`. Rebuild the legacy examples with `node skills/smart-ui-generator/assets/source/rebuild.mjs <output-directory>`; those outputs still require the cleanup above.
