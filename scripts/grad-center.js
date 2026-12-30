const url = "https://planetceles.github.io/graduation-center/data/resources.json";

const cards = document.querySelector("#resources");

async function getGraduationResourcesData() {
    try {
        const response = await fetch(url);
        const data = await response.json();

        displayGraduationResources(data.resources);
    }
    catch (error) {
        console.error("Resources fetch error:", error);
    }
}
getGraduationResourcesData();

const displayGraduationResources = (resources) => {
    resources.forEach((resource) => {
        let card = document.createElement("section");
        let title = document.createElement("h3");
        let institution = document.createElement("h4");
        let category = document.createElement("p");
        let description = document.createElement("p");
        let institution_url = document.createElement("p");
        let tag = document.createElement("p");
        let website = document.createElement("p");

        // a new section to have the institution name and the url together
        let institutions = document.createElement("div");
        institutions.classList.add("institution")
        institution_url.classList.add("url");

        card.classList.add("resource-card");
        // institution.classList.add("institution");
        // institution_url.classList.add("institution")
        description.classList.add("description");

        title.textContent = `${resource.title}`;

        category.innerHTML = `<strong>Category: ${resource.category}</strong>`;
        description.innerHTML = `<p>Description</p>${resource.description}`;
        institution.innerHTML = `${resource.institution}`;
        institution_url.innerHTML = `<a href="${resource.url}" target="_blank" rel="noopener noreferrer">Go to Website</a>`;
        website.innerHTML = `${resource.url}`;
        tag.innerHTML = `<strong>Tags: </strong>${resource.tags}`;

        card.appendChild(title);
        // institution name and url
        institutions.appendChild(institution);
        institutions.appendChild(institution_url);
        card.appendChild(institutions);

        card.appendChild(category);
        card.appendChild(description);
        card.appendChild(tag);
        card.appendChild(website);

        
        
        
        

        cards.appendChild(card);
        // cards.appendChild(institutions);
    });
}