Assessed Module Learning Outcomes 
The Learning Outcomes for this module align with the marking criteria which can be found at the end of 
this brief. Ensure you understand the marking criteria to ensure successful achievement of the 
assessment task. 
1. Demonstrate a sound knowledge of information retrieval principles.  
2. Apply main data structures used in index construction in Python or a similar high-level language.  
3. Implement a typical web crawler and query processor, in Python or similar high-level language.  
4. Acquire knowledge and skill to apply common machine learning methods for text classification and 
document clustering.  
5. Build the outline of a minimum viable vertical search engine for text retrieval.  
 
 
Assignment Task 
There are two tasks in this coursework. You can use any general-purpose programming language of your 
choice to perform these tasks. However, Python is recommended. The tasks are specified next.  
Task 1: Search Engine  
Create a vertical search engine comparable to Google Scholar, but specialized in retrieving just 
papers/books published by a member of Coventry University's Research Centre for Computational 
Science and Mathematical Modelling : https://pureportal.coventry.ac.uk/en/organisations/ics-research
centre-for-computational-science-and-mathematical-mo  
That is, at least one of the co-authors is a member of this department.  
Your system crawls the relevant web pages and retrieves information about all available publications. 
For each publication, it extracts available data (such as authors, publication year, and title) and the links 
to both the publication page and the author's profile (also called "pureportal" profile) page. 
Make sure you that your crawler is polite, i.e., it preserves the robots.txt rules and does not hit the 
servers unnecessarily or too fast.  
Because of low rate of changes to this information, your crawler may be scheduled to look for new 
information, say, once per week, but it should ideally be able to do so automatically, as a scheduled 
task. Every time it runs, it should update the index with the new data. Make sure you apply the required 
pre-processing tasks to both the crawled data and the users' queries. 
From the user's perspective, your system provides an interface like Google Scholar's main page, where 
the user may enter in queries/keywords concerning the resources they wish to locate. The results will 
then be shown by your system, arranged by relevancy, in a manner like Google Scholar. However, the 
search results are limited to this department members' publications. Unless you aim to earn a score of 
70 or above, the user interface does not need to be web-based (like Google Scholar), and the usual 
Python interface in your IDE would do. However, for more usability, it would be preferable to be able to 
click on the printed links rather than copying and pasting them into a browser.  
Task 2: Document Clustering 
First, collect several documents that belong to different categories, namely Business, Entertainment and 
Health. Each document should be at least one sentence (the longer is usually the better). The total 
number of documents is up to you but should be at least 100 (the more is usually the better). You may 
collect these documents from publicly available web sites such as BBC news websites, but make sure 
you preserve their copyrights and terms of use and clearly cite them in your work. You may simply copy
paste such texts manually and writing an RSS feed reader/crawler to do it automatically is NOT 
mandatory.  Once you have collected sufficient documents, cluster them using a standard clustering 
method (e.g., K-means).  
 Finally, use the created model to assign a new document to one of the existing clusters. That is, the user 
enters a document (e.g., a sentence) and your system outputs the right cluster.  
 NOTE: You must show in your report and viva that your system suggests the right cluster for variety of 
inputs, e.g., short and long inputs, those with and without stop worlds, inputs of different topics, as well 
as more challenging inputs to show the system is robust enough.  

Assessment Criteria 
Marking Requirement for each Task 
Requirements   
Fully working crawler component  
Marks  
25  
Must completely crawl the CU profile in google scholar and subsequent links in BFS manner. It 
should be scheduled to re-crawl to extract new data automatically.  
Construction of Inverted Index  
Construction of the index based on appropriate data structures studied in the module as opposed 
to naïve database tables. The index should be updated once new data are received from the 
crawler component.  
Fully working query processor component  
Displaying results relevant to given queries  
15  
25  
Fully working document classification component  
25  
A standard classification algorithm such as Naïve Bayes Classifier must be used. In addition, the 
learned model must be used to identify the right classification (e.g., Business, Health or Politics) 
for a given input. Various inputs must be used both in the report (via screenshots) and the viva to 
show that the system is accurate and robust.  
Overall usability  
Acceptable response time, accuracy of results, nice interface, readable results sorted by 
relevance, subject grouping, and anything else that might affect the usability of the product. 