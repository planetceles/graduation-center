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
        let title
    })
}