/**
 * @NApiVersion 2.x
 * @NScriptType Restlet
 * @NModuleScope SameAccount
 */
define(['N/log', 'N/task'],
/**
 * @param {log} log
 * @param {task} task
 */
function(log, task) {
   
    /**
     * Function called upon sending a GET request to the RESTlet.
     *
     * @param {Object} requestParams - Parameters from HTTP request URL; parameters will be passed into function as an Object (for all supported content types)
     * @returns {string | Object} HTTP response body; return string when request Content-Type is 'text/plain'; return Object when request Content-Type is 'application/json'
     * @since 2015.1
     */
    function doGet(requestParams) {
			//alert('requestParams: '+requestParams);
			log.debug({
				title: 'requestParams: ', 
				details: requestParams.recID
			});
			
        	var mrTask = task.create({
                taskType : task.TaskType.MAP_REDUCE,
                params: {
                	'custscript_id_rec': requestParams.recID
                }
            });
             mrTask.scriptId = 'customscript_glm_mr_popola_upc_code';
             mrTask.deploymentId = 'customdeploy_glm_mr_popola_upc_code';
             mrTask.submit();
    return "Ho lanciato lo script Map/Reduce";

    }
    
    /**
     * Function called upon sending a PUT request to the RESTlet.
     *
     * @param {string | Object} requestBody - The HTTP request body; request body will be passed into function as a string when request Content-Type is 'text/plain'
     * or parsed into an Object when request Content-Type is 'application/json' (in which case the body must be a valid JSON)
     * @returns {string | Object} HTTP response body; return string when request Content-Type is 'text/plain'; return Object when request Content-Type is 'application/json'
     * @since 2015.2
     */
    function doPut(requestBody) {

    }


    /**
     * Function called upon sending a POST request to the RESTlet.
     *
     * @param {string | Object} requestBody - The HTTP request body; request body will be passed into function as a string when request Content-Type is 'text/plain'
     * or parsed into an Object when request Content-Type is 'application/json' (in which case the body must be a valid JSON)
     * @returns {string | Object} HTTP response body; return string when request Content-Type is 'text/plain'; return Object when request Content-Type is 'application/json'
     * @since 2015.2
     */
    function doPost(requestBody) {

    }

    /**
     * Function called upon sending a DELETE request to the RESTlet.
     *
     * @param {Object} requestParams - Parameters from HTTP request URL; parameters will be passed into function as an Object (for all supported content types)
     * @returns {string | Object} HTTP response body; return string when request Content-Type is 'text/plain'; return Object when request Content-Type is 'application/json'
     * @since 2015.2
     */
    function doDelete(requestParams) {

    }

    return {
    	'get': doGet
    	/*
        'get': function(requestParams) {
        				//alert('requestParams: '+requestParams);
        				log.debug({
        					title: 'requestParams: ', 
        					details: requestParams.parametername
        				});
        				
			        	var mrTask = task.create({
			                taskType : task.TaskType.MAP_REDUCE,
			                params: {
			                    id_rec: true
			                }
			                });
			             mrTask.scriptId = 'customscript_glm_mr_popola_upc_code';
			             mrTask.deploymentId = 'customdeploy_glm_mr_popola_upc_code';
			             mrTask.submit();
			    return "Ho lanciato lo script Map/Reduce";
          }*/
    };
    
});
